## API Integration Guide - Frontend & Backend

### Overview
Frontend React app communicates with Spring Boot backend using REST APIs. All requests go through `axiosClient` which handles authentication tokens and error handling.

---

## 1. BOOKING API INTEGRATION

### Create Booking
```javascript
// File: src/services/api/bookingApi.js
import * as bookingApi from '@/services/api/bookingApi';

const bookingRequest = {
  scheduleId: "s001",           // Required: Schedule ID
  numAdults: 2,                 // Required: Number of adults
  numChildren: 1,               // Required: Number of children
  customerName: "Nguyễn Văn A", // Required: Customer name
  customerEmail: "user@example.com", // Required: Customer email
  customerPhone: "0912345678",  // Optional: Phone
  depositPercent: 30,           // Required: 30 or 50
  notes: "Có yêu cầu đặc biệt"  // Optional: Notes
};

try {
  const booking = await bookingApi.createBooking(bookingRequest);
  console.log('Booking created:', booking);
  // Response: { bookingId, bookingCode, totalAmount, depositAmount, ... }
} catch (error) {
  console.error('Failed to create booking:', error);
}
```

### Get My Bookings
```javascript
const bookings = await bookingApi.getMyBookings();
// Returns: Array of booking objects
```

### Get Booking by ID
```javascript
const booking = await bookingApi.getMyBookingById("bookingId123");
// Returns: { bookingId, tourInfo, scheduleInfo, paymentStatus, totalAmount, ... }
```

### Request Cancellation
```javascript
const cancellationRequest = {
  reason: "Lý do hủy"
};

const response = await bookingApi.requestCancellation("bookingId", cancellationRequest);
// Response: { requestId, status: "PENDING", refundPercent, expectedRefund, ... }
```

---

## 2. PAYMENT API INTEGRATION

### Get Payment Summary
```javascript
import * as paymentApi from '@/services/api/paymentApi';

const summary = await paymentApi.getPaymentSummary("bookingId");
// Response: {
//   bookingId,
//   bookingCode,
//   totalAmount,
//   depositAmount,
//   paidAmount,
//   remainingAmount,
//   paymentStatus,
//   dueDate,
//   lastPaymentDate,
//   payments: [...]
// }
```

### Create Payment
```javascript
const paymentRequest = {
  bookingId: "BK20260301001",           // Required
  paymentType: "DEPOSIT",               // DEPOSIT, REMAINING, FULL
  paymentMethod: "BANK_TRANSFER",       // CASH, BANK_TRANSFER, CREDIT_CARD, E_WALLET
  amount: 3660000,                      // Required: Amount to pay
  transactionId: "TXN123456",           // Optional: Transaction ID
  paymentNote: "Chuyển khoản qua MBBank" // Optional: Payment note
};

try {
  const payment = await paymentApi.createPayment(paymentRequest);
  console.log('Payment created:', payment);
  // Response: { paymentId, status: "PENDING", amount, ... }
} catch (error) {
  console.error('Failed to create payment:', error);
}
```

### Confirm Payment (Admin Only)
```javascript
const confirmRequest = {
  transactionId: "TXN123456",  // Optional
  paymentNote: "Đã nhận qua MB Bank" // Optional
};

const payment = await paymentApi.confirmPayment("paymentId", confirmRequest);
// Status changes from PENDING to PAID
```

### Create Refund (Admin Only)
```javascript
const refundRequest = {
  bookingId: "BK20260301001",
  paymentId: "PAY001",
  refundReason: "Khách hủy do bệnh"
};

const refund = await paymentApi.createRefund(refundRequest);
// Response: { refundId, refundAmount, refundPercent, status: "PENDING", ... }

// Refund policy:
// > 15 days before tour → 70% refund
// 7–15 days → 50% refund
// 3–7 days → 30% refund
// < 3 days → 0% refund
```

---

## 3. FULL BOOKING FLOW EXAMPLE

### Step 1: Display Tour Detail with Schedules
```javascript
import * as tourApi from '@/services/api/tourApi';
import * as scheduleApi from '@/services/api/scheduleApi';

// Load tour
const tour = await tourApi.getTourById("t001");
console.log('Tour:', tour);
// {
//   tourId, title, description, 
//   priceAdult, priceChild,
//   destination, durationDays, durationNights,
//   tourType, rating, ...
// }

// Load available schedules
const schedules = await scheduleApi.getAvailableByTourId("t001");
// [{
//   scheduleId, departureDate, returnDate,
//   maxSeats, bookedSeats, availableSeats, status
// }]
```

### Step 2: User Selects Schedule & Booking Details
```javascript
// User selects:
const selectedScheduleId = "s001";
const numAdults = 2;
const numChildren = 1;

// Calculate total
const totalPrice = (tour.priceAdult * numAdults) + (tour.priceChild * numChildren);
const depositAmount = totalPrice * 0.3; // 30% deposit
```

### Step 3: Create Booking
```javascript
const booking = await bookingApi.createBooking({
  scheduleId: selectedScheduleId,
  numAdults: numAdults,
  numChildren: numChildren,
  customerName: user.name,
  customerEmail: user.email,
  depositPercent: 30
});

// booking = {
//   bookingId: "BK20260301001",
//   bookingCode: "BK20260301001",
//   totalAmount: 12200000,
//   depositAmount: 3660000,
//   paymentStatus: "UNPAID",
//   dueDate: "2026-04-07"
// }
```

### Step 4: Create Payment (Deposit)
```javascript
const payment = await paymentApi.createPayment({
  bookingId: booking.bookingId,
  paymentType: "DEPOSIT",
  paymentMethod: "BANK_TRANSFER",
  amount: booking.depositAmount
});

// payment = {
//   paymentId: "PAY001",
//   status: "PENDING", // Waiting for admin confirmation
//   amount: 3660000,
//   dueDate: "2026-04-07"
// }
```

### Step 5: Admin Confirms Payment
```
// Backend admin receives notification
// Admin verifies payment transfer
// Admin calls confirmPayment API (from admin panel)

const confirmedPayment = await paymentApi.confirmPayment(payment.paymentId, {
  transactionId: "TXN123456",
  paymentNote: "Đã nhận qua MB Bank"
});

// Now booking status updates to "DEPOSITED"
// And becomes "CONFIRMED" if full payment received
```

---

## 4. RESPONSE STRUCTURE

### Error Response
```javascript
{
  "code": "VALIDATION_FAILED",
  "message": "Lý do lỗi chi tiết",
  "timestamp": "2026-04-01T10:30:00"
}
```

### Success Response
```javascript
{
  "code": "SUCCESS",
  "message": "Thao tác thành công",
  "data": { /* Object or Array */ },
  "timestamp": "2026-04-01T10:30:00"
}
```

---

## 5. API ENDPOINTS SUMMARY

### Booking Endpoints
- `POST /api/bookings` - Create booking
- `GET /api/bookings/my` - Get my bookings
- `GET /api/bookings/my/{bookingId}` - Get booking detail
- `POST /api/bookings/{bookingId}/cancel-request` - Request cancellation
- `PATCH /api/bookings/{bookingId}/status?status=COMPLETED` - Update status (Admin)

### Payment Endpoints
- `POST /api/payments` - Create payment
- `GET /api/payments/booking/{bookingId}/summary` - Get payment summary
- `GET /api/payments/booking/{bookingId}` - Get all payments for booking
- `PATCH /api/payments/{paymentId}/confirm` - Confirm payment (Admin)
- `POST /api/payments/refunds` - Create refund request (Admin)
- `PATCH /api/payments/refunds/{refundId}/process?approved=true` - Process refund (Admin)

---

## 6. AUTHENTICATION

All API calls automatically include JWT token from localStorage:
```javascript
// In axiosClient.js, interceptor adds:
headers.Authorization = `Bearer ${token}`;
```

If token is missing or expired:
- User is redirected to login
- Refresh token is used if available
- If refresh fails, user must log in again

---

## 7. ERROR HANDLING

```javascript
try {
  const booking = await bookingApi.createBooking(request);
  showToast('✅ Đặt tour thành công!');
} catch (error) {
  // error.response?.data?.message contains error details
  showToast('❌ ' + error.message);
  
  // Common errors:
  // BOOKING_SCHEDULE_FULL - Schedule is full
  // BOOKING_ALREADY_EXISTS - User already booked this schedule
  // PAYMENT_AMOUNT_INVALID - Payment amount exceeds remaining
  // ACCESS_DENIED - Not authorized
}
```

---

## 8. DEPOSIT CALCULATION

Formula: `depositAmount = totalAmount × depositPercent / 100`

Allowed deposit percents: **30% or 50%**

Example:
- Tour price: 4,500,000 VND per adult
- 2 adults: 9,000,000 VND
- 1 child: 3,200,000 VND
- Total: 12,200,000 VND
- Deposit 30%: **3,660,000 VND**
- Remaining: **8,540,000 VND** (due before tour starts)

---

## 9. PAYMENT STATUS FLOW

```
User Creates Booking
    ↓
bookingPaymentStatus = UNPAID
    ↓
User Creates Payment (DEPOSIT)
    ↓
paymentStatus = PENDING (waiting for admin confirmation)
    ↓
Admin Confirms Payment
    ↓
paymentStatus = PAID
bookingPaymentStatus = DEPOSITED
bookingStatus = DEPOSITED
    ↓
User Pays Remaining Amount
    ↓
Admin Confirms Remaining Payment
    ↓
bookingPaymentStatus = FULLY_PAID
bookingStatus = CONFIRMED
```

---

## 10. CANCELLATION FLOW

```
User Requests Cancellation
    ↓
CancellationRequest created with status = PENDING
System calculates refundPercent based on days before tour:
  > 15 days → 70%
  7-15 days → 50%
  3-7 days → 30%
  < 3 days → 0%
    ↓
Admin Reviews Request
    ↓
If Approved:
  - Booking.status = CANCELLED
  - RefundPayment created
  - Notification sent to customer
    ↓
If Rejected:
  - CancellationRequest.status = REJECTED
  - Rejection reason sent to customer
```

---

## Notes

- All dates should be in ISO 8601 format: `2026-04-20T10:30:00Z`
- All prices are in Vietnamese Dong (VND)
- Customer must be logged in to create bookings
- Bookings cannot be edited after creation - user must cancel and rebook
- All actions are tracked with timestamps and admin user IDs
- Notifications are sent automatically via NotificationService
