# Complete Booking & Payment System Integration

## Project Structure

```
bookingtour-fe/
├── src/
│   ├── services/
│   │   ├── axiosClient.js          ← Base HTTP client
│   │   └── api/
│   │       ├── tourApi.js           ← Tour endpoints
│   │       ├── scheduleApi.js        ← Schedule endpoints
│   │       ├── reviewApi.js          ← Review endpoints
│   │       ├── bookingApi.js         ← ✨ NEW: Booking endpoints
│   │       └── paymentApi.js         ← ✨ NEW: Payment endpoints
│   ├── hooks/
│   │   ├── useAuth.js               ← Auth hook
│   │   ├── useToast.js              ← Toast notifications
│   │   └── useBooking.js            ← ✨ NEW: Booking hook
│   ├── components/
│   │   ├── tours/
│   │   │   └── TourDetailPage.jsx   ← Updated: Booking form
│   │   ├── profile/
│   │   │   └── BookingsTab.jsx      ← ✨ NEW: My bookings
│   │   └── payment/
│   │       └── PaymentPage.jsx      ← ✨ NEW: Payment form
│   └── ...
```

---

## Data Flow Architecture

### 1. Tour Selection Flow
```
HomePage/ToursPage
    ↓
(User clicks tour)
    ↓
TourDetailPage (loads tour + schedules)
    ├── tourApi.getTourById(tourId)
    ├── scheduleApi.getAvailableByTourId(tourId)
    └── reviewApi.getByTourId(tourId)
    ↓
(User selects schedule & guest count)
    ↓
(User clicks "Đặt tour")
    ↓
bookingApi.createBooking(request)
    ↓
Backend: BookingServiceImpl.create()
    ├── Validate schedule availability
    ├── Check for duplicates
    ├── Calculate total & deposit
    ├── Create Booking entity
    ├── Update schedule booked seats
    └── Send notification
    ↓
Response: { bookingId, bookingCode, totalAmount, depositAmount, ... }
    ↓
Navigate to ProfilePage (bookings tab)
```

### 2. Payment Flow
```
ProfilePage (BookingsTab)
    ↓
(User clicks "Thanh toán")
    ↓
PaymentPage
    ├── paymentApi.getPaymentSummary(bookingId)
    │   └── Shows: totalAmount, paidAmount, remainingAmount, dueDate
    ↓
(User selects payment amount & method)
    ↓
(User confirms payment)
    ↓
paymentApi.createPayment(request)
    ↓
Backend: PaymentServiceImpl.createPayment()
    ├── Validate booking exists
    ├── Check payment status
    ├── Validate amount not exceeding remaining
    ├── Create Payment entity
    ├── Set status = PENDING
    └── Send notification to user
    ↓
Response: { paymentId, status: "PENDING", amount, ... }
    ↓
Show "Payment submitted" message
    ↓
(Admin receives notification)
    ├── Admin verifies bank transfer
    ├── Admin calls confirmPayment()
    ├── Backend updates: Payment.status = PAID
    ├── Backend updates: Booking.paidAmount += amount
    ├── Backend updates: Booking.paymentStatus (DEPOSITED/FULLY_PAID)
    └── Backend sends confirmation notification to customer
    ↓
Customer sees payment confirmed in profile
```

---

## API Contracts

### Booking API

#### 1. Create Booking
```
POST /api/bookings

Request:
{
  "scheduleId": "s001",           // String, required
  "numAdults": 2,                 // Integer, required, >= 1
  "numChildren": 0,               // Integer, required, >= 0
  "customerName": "Nguyễn Văn A", // String, required
  "customerEmail": "user@example.com", // String, required
  "customerPhone": "0912345678",  // String, optional
  "depositPercent": 30,           // Integer, required (30 or 50)
  "notes": "Special requests"      // String, optional
}

Response (201 Created):
{
  "code": "SUCCESS",
  "message": "Đặt tour thành công",
  "data": {
    "bookingId": "BK001",
    "bookingCode": "BK20260301001",
    "userId": "user123",
    "schedule": { /* Tour & Schedule info */ },
    "customerName": "Nguyễn Văn A",
    "customerEmail": "user@example.com",
    "numAdults": 2,
    "numChildren": 0,
    "totalAmount": 12200000,
    "depositAmount": 3660000,
    "depositPercent": 30,
    "paidAmount": 0,
    "remainingAmount": 12200000,
    "paymentStatus": "UNPAID",    // UNPAID, DEPOSITED, FULLY_PAID, REFUNDED
    "status": "PENDING",          // PENDING, CONFIRMED, COMPLETED, CANCELLED
    "dueDate": "2026-04-07",
    "createdAt": "2026-03-29T10:30:00Z"
  },
  "timestamp": "2026-03-29T10:30:00Z"
}

Error (400 Bad Request):
{
  "code": "BOOKING_SCHEDULE_FULL",
  "message": "Lịch khởi hành đã hết chỗ",
  "timestamp": "2026-03-29T10:30:00Z"
}

Common Errors:
- SCHEDULE_NOT_FOUND
- BOOKING_SCHEDULE_FULL
- BOOKING_ALREADY_EXISTS
- USER_NOT_FOUND
- VALIDATION_FAILED (invalid deposit percent)
```

### Payment API

#### 1. Get Payment Summary
```
GET /api/payments/booking/{bookingId}/summary

Response (200 OK):
{
  "code": "SUCCESS",
  "data": {
    "bookingId": "BK001",
    "bookingCode": "BK20260301001",
    "totalAmount": 12200000,
    "depositAmount": 3660000,
    "paidAmount": 3660000,
    "remainingAmount": 8540000,
    "paymentStatus": "DEPOSITED",
    "dueDate": "2026-04-07",
    "lastPaymentDate": "2026-03-29T11:00:00Z",
    "payments": [
      {
        "paymentId": "PAY001",
        "paymentType": "DEPOSIT",
        "paymentMethod": "BANK_TRANSFER",
        "amount": 3660000,
        "paymentStatus": "PAID",
        "transactionId": "TXN123456",
        "paidAt": "2026-03-29T11:00:00Z",
        "confirmedAt": "2026-03-29T11:15:00Z"
      }
    ]
  }
}
```

#### 2. Create Payment
```
POST /api/payments

Request:
{
  "bookingId": "BK001",
  "paymentType": "DEPOSIT",          // DEPOSIT, REMAINING, FULL
  "paymentMethod": "BANK_TRANSFER",  // CASH, BANK_TRANSFER, CREDIT_CARD, E_WALLET
  "amount": 3660000,
  "transactionId": "TXN123456",      // Optional
  "paymentNote": "Chuyển MB Bank"    // Optional
}

Response (201 Created):
{
  "code": "SUCCESS",
  "message": "Tạo yêu cầu thanh toán thành công, vui lòng chờ xác nhận",
  "data": {
    "paymentId": "PAY001",
    "bookingId": "BK001",
    "paymentType": "DEPOSIT",
    "paymentMethod": "BANK_TRANSFER",
    "amount": 3660000,
    "paymentStatus": "PENDING",
    "transactionId": "TXN123456",
    "dueDate": "2026-04-07",
    "createdAt": "2026-03-29T10:30:00Z"
  }
}

Error (400 Bad Request):
{
  "code": "PAYMENT_AMOUNT_INVALID",
  "message": "Số tiền không được vượt quá số tiền còn lại (8.540.000 VNĐ)",
  "timestamp": "2026-03-29T10:30:00Z"
}

Common Errors:
- BOOKING_FULLY_PAID
- PAYMENT_DEPOSIT_EXISTS
- PAYMENT_AMOUNT_INVALID
```

---

## Frontend Components Integration

### TourDetailPage.jsx
```javascript
import * as bookingApi from '@/services/api/bookingApi';

// When user clicks "Đặt tour":
const booking = await bookingApi.createBooking({
  scheduleId: selectedScheduleId,
  numAdults: guestCount,
  numChildren: 0,
  customerName: user.name,
  customerEmail: user.email,
  depositPercent: 30
});

// Response:
// {
//   bookingId: "BK001",
//   bookingCode: "BK20260301001",
//   totalAmount: 12200000,
//   depositAmount: 3660000,
//   ...
// }
```

### ProfilePage - BookingsTab.jsx
```javascript
import useBooking from '@/hooks/useBooking';

const { bookings, loadBookings, getPaymentSummary } = useBooking();

// Load bookings on mount
useEffect(() => {
  loadBookings();
}, []);

// Display payment summary for each booking
const summary = await getPaymentSummary(bookingId);
// Shows: totalAmount, paidAmount, remainingAmount, lastPaymentDate
```

### PaymentPage.jsx
```javascript
import useBooking from '@/hooks/useBooking';

const { getPaymentSummary, createPayment } = useBooking();

// Load payment info
const summary = await getPaymentSummary(bookingId);

// Create payment when user confirms
const payment = await createPayment({
  bookingId: bookingId,
  paymentType: "DEPOSIT",
  paymentMethod: "BANK_TRANSFER",
  amount: amount
});
```

---

## Error Handling & User Feedback

### Common Scenarios

#### 1. User tries to book but not logged in
```javascript
if (!user) {
  showToast('❌ Vui lòng đăng nhập để đặt tour');
  navigate('/auth/login');
}
```

#### 2. Schedule has no available seats
```javascript
try {
  await createBooking(request);
} catch (error) {
  if (error.response?.data?.code === 'BOOKING_SCHEDULE_FULL') {
    showToast('❌ Lịch khởi hành đã hết chỗ');
  }
}
```

#### 3. Payment amount exceeds remaining
```javascript
if (paymentAmount > summary.remainingAmount) {
  showToast('❌ Số tiền thanh toán vượt quá số tiền còn lại');
}
```

---

## Deposit Calculation Examples

### Example 1: 2 adults, 1 child
```
Tour: Hà Nội - Hạ Long 4N3Đ
Price Adult: 4,500,000 VND
Price Child: 3,200,000 VND

Total = (2 × 4,500,000) + (1 × 3,200,000)
      = 9,000,000 + 3,200,000
      = 12,200,000 VND

Deposit 30% = 12,200,000 × 30% = 3,660,000 VND
Remaining  = 12,200,000 - 3,660,000 = 8,540,000 VND

DueDate    = 3 days before departure
```

---

## Booking Status Lifecycle

```
PENDING (Created)
    ↓
(User pays deposit)
    ↓
DEPOSITED (30% paid, awaiting remaining)
    ↓
(User pays remaining or auto-payment on due date)
    ↓
CONFIRMED (100% paid)
    ↓
(Tour departs)
    ↓
COMPLETED (Tour finished)

OR at any stage:
    ↓
CANCELLED (User requests cancellation)
```

---

## Payment Status Lifecycle

```
UNPAID (Created, no payment yet)
    ↓
(User creates payment)
    ↓
PENDING (Waiting for admin confirmation)
    ↓
(Admin confirms via bank transfer)
    ↓
PAID (Confirmed)

OR:
    ↓
CANCELLED (Payment cancelled by admin)

OR:
    ↓
REFUNDED (Refund processed)
```

---

## Testing Checklist

- [ ] User can view tour detail
- [ ] User can select schedule
- [ ] User can choose guest count
- [ ] Total price calculates correctly
- [ ] Booking creation works
- [ ] Booking appears in profile
- [ ] Payment creation works
- [ ] Payment shows as PENDING
- [ ] User can view payment summary
- [ ] Remaining amount shows correctly
- [ ] Admin can confirm payment
- [ ] User receives notifications
- [ ] Booking status updates after payment
- [ ] Error messages display correctly
- [ ] User cannot book when not logged in
- [ ] Cannot book full schedule

---

## Notes

- All API calls include JWT token automatically via axiosClient
- Timestamps are in UTC (ISO 8601 format)
- All currency amounts in Vietnamese Dong (VND)
- Booking cannot be edited after creation
- Cancellation creates separate CancellationRequest for admin approval
- Refund policy depends on days before tour departure
- All user actions trigger notifications via NotificationService
