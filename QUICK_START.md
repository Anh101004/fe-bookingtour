## Quick Start Guide - Booking & Payment

### 1️⃣ Import Required Services

```javascript
// In any component:
import * as bookingApi from '@/services/api/bookingApi';
import * as paymentApi from '@/services/api/paymentApi';
import useBooking from '@/hooks/useBooking';
```

---

### 2️⃣ Create a Booking (Simplest Example)

```javascript
import * as bookingApi from '@/services/api/bookingApi';

async function createBooking() {
  try {
    const booking = await bookingApi.createBooking({
      scheduleId: "s001",
      numAdults: 2,
      numChildren: 1,
      customerName: "Nguyễn Văn A",
      customerEmail: "user@example.com",
      depositPercent: 30
    });
    
    console.log('✅ Booking created:', booking.bookingCode);
    // booking.bookingId = "BK001"
    // booking.totalAmount = 12,200,000
    // booking.depositAmount = 3,660,000
    
  } catch (error) {
    console.error('❌ Failed:', error.message);
  }
}
```

---

### 3️⃣ Get My Bookings

```javascript
import * as bookingApi from '@/services/api/bookingApi';

async function getMyBookings() {
  const bookings = await bookingApi.getMyBookings();
  console.log(`Found ${bookings.length} bookings`);
  
  bookings.forEach(b => {
    console.log(`${b.bookingCode} - ${b.status}`);
  });
}
```

---

### 4️⃣ Get Payment Summary

```javascript
import * as paymentApi from '@/services/api/paymentApi';

async function showPaymentInfo() {
  const summary = await paymentApi.getPaymentSummary("BK001");
  
  console.log(`Total: ${summary.totalAmount}₫`);
  console.log(`Paid: ${summary.paidAmount}₫`);
  console.log(`Remaining: ${summary.remainingAmount}₫`);
  console.log(`Status: ${summary.paymentStatus}`);
  
  // Display payment history
  summary.payments.forEach(p => {
    console.log(`${p.paymentType}: ${p.amount}₫ (${p.paymentStatus})`);
  });
}
```

---

### 5️⃣ Create a Payment

```javascript
import * as paymentApi from '@/services/api/paymentApi';

async function payDeposit() {
  try {
    const payment = await paymentApi.createPayment({
      bookingId: "BK001",
      paymentType: "DEPOSIT",           // 30% of total
      paymentMethod: "BANK_TRANSFER",
      amount: 3660000                   // Pre-calculated deposit
    });
    
    console.log('✅ Payment created:', payment.paymentId);
    // Status will be PENDING until admin confirms
    
  } catch (error) {
    console.error('❌ Payment failed:', error.message);
  }
}
```

---

### 6️⃣ Request Cancellation

```javascript
import * as bookingApi from '@/services/api/bookingApi';

async function cancelBooking() {
  try {
    const response = await bookingApi.requestCancellation("BK001", {
      reason: "Changed plans"
    });
    
    console.log('✅ Cancellation requested');
    console.log(`Expected refund: ${response.expectedRefund}₫`);
    console.log(`Refund %: ${response.refundPercent}%`);
    
  } catch (error) {
    console.error('❌ Cancellation failed:', error.message);
  }
}
```

---

### 7️⃣ Use useBooking Hook (Recommended)

```javascript
import useBooking from '@/hooks/useBooking';
import { useEffect } from 'react';

export default function MyBookings() {
  const {
    bookings,
    loading,
    createBooking,
    getPaymentSummary,
    createPayment
  } = useBooking();

  // Load bookings on mount
  useEffect(() => {
    (async () => {
      const bookings = await getMyBookings();
      // bookings are automatically in state
    })();
  }, []);

  // Create booking
  const handleBooking = async () => {
    const booking = await createBooking({
      scheduleId: "s001",
      numAdults: 2,
      numChildren: 0,
      customerName: "John",
      customerEmail: "john@example.com",
      depositPercent: 30
    });
    
    console.log('New booking:', booking);
  };

  // Make payment
  const handlePayment = async (bookingId) => {
    const payment = await createPayment({
      bookingId,
      paymentType: "DEPOSIT",
      paymentMethod: "BANK_TRANSFER",
      amount: 3660000
    });
    
    console.log('Payment created:', payment);
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <h2>My Bookings ({bookings.length})</h2>
      {bookings.map(b => (
        <div key={b.bookingId}>
          <p>{b.bookingCode} - {b.status}</p>
          <button onClick={() => handlePayment(b.bookingId)}>
            Pay
          </button>
        </div>
      ))}
    </div>
  );
}
```

---

### 8️⃣ Format Currency

```javascript
// Helper function
const fmt = (amount) => {
  return new Intl.NumberFormat('vi-VN').format(amount) + ' ₫';
};

// Usage:
console.log(fmt(12200000));  // Output: 12,200,000 ₫
console.log(fmt(3660000));   // Output: 3,660,000 ₫
```

---

### 9️⃣ Complete Example Component

```javascript
import React, { useState, useEffect } from 'react';
import useBooking from '@/hooks/useBooking';

export default function BookingFlow() {
  const [scheduleId, setScheduleId] = useState("s001");
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(1);
  const [loading, setLoading] = useState(false);
  const { createBooking, getPaymentSummary } = useBooking();

  const handleCreateBooking = async () => {
    setLoading(true);
    try {
      const booking = await createBooking({
        scheduleId,
        numAdults: adults,
        numChildren: children,
        customerName: "Nguyễn Văn A",
        customerEmail: "user@example.com",
        depositPercent: 30
      });

      alert(`✅ Booking created: ${booking.bookingCode}`);
      
      // Show payment details
      const payment = await getPaymentSummary(booking.bookingId);
      alert(`Deposit: ${payment.depositAmount}₫`);
      
    } catch (error) {
      alert(`❌ Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '20px', maxWidth: '500px' }}>
      <h1>Create Booking</h1>
      
      <label>Schedule: </label>
      <select value={scheduleId} onChange={e => setScheduleId(e.target.value)}>
        <option value="s001">2026-04-20</option>
        <option value="s002">2026-05-10</option>
      </select>
      <br /><br />

      <label>Adults: </label>
      <input type="number" value={adults} onChange={e => setAdults(+e.target.value)} />
      <br /><br />

      <label>Children: </label>
      <input type="number" value={children} onChange={e => setChildren(+e.target.value)} />
      <br /><br />

      <button 
        onClick={handleCreateBooking}
        disabled={loading}
        style={{ padding: '10px 20px', cursor: loading ? 'not-allowed' : 'pointer' }}
      >
        {loading ? 'Creating...' : 'Create Booking'}
      </button>
    </div>
  );
}
```

---

### 🔟 Common Error Codes

```javascript
// Handle specific errors
try {
  await bookingApi.createBooking(request);
} catch (error) {
  const code = error.response?.data?.code;
  
  switch (code) {
    case 'BOOKING_SCHEDULE_FULL':
      showToast('❌ Schedule is full');
      break;
    case 'BOOKING_ALREADY_EXISTS':
      showToast('❌ You already booked this schedule');
      break;
    case 'USER_NOT_FOUND':
      showToast('❌ Please login first');
      break;
    case 'VALIDATION_FAILED':
      showToast('❌ Invalid input: ' + error.response.data.message);
      break;
    default:
      showToast('❌ Error: ' + error.message);
  }
}
```

---

### 1️⃣1️⃣ Debugging Tips

```javascript
// 1. Enable logging
console.log('Request:', bookingRequest);
const booking = await bookingApi.createBooking(bookingRequest);
console.log('Response:', booking);

// 2. Check response structure
console.log(booking.bookingId);       // Should exist
console.log(booking.totalAmount);     // Should be > 0
console.log(booking.depositAmount);   // Should be totalAmount * 30%

// 3. Verify payment summary
const summary = await paymentApi.getPaymentSummary(booking.bookingId);
console.log('Remaining:', summary.remainingAmount);  // Should equal totalAmount
console.log('Paid:', summary.paidAmount);           // Should be 0

// 4. Check in Redux DevTools / Network tab
// Go to Browser DevTools → Network tab
// Check XHR requests to /api/bookings and /api/payments
```

---

### Key Points

✅ **Always** check if user is logged in before creating booking  
✅ **Validate** schedule is available  
✅ **Calculate** total = (adults × priceAdult) + (children × priceChild)  
✅ **Confirm** deposit is 30% of total  
✅ **Handle** errors with user-friendly messages  
✅ **Show** loading state during API calls  
✅ **Refresh** bookings list after creation  
✅ **Redirect** to profile after successful booking  

---

### Related Files

- 📄 API_INTEGRATION_GUIDE.md - Complete API documentation
- 📄 COMPLETE_INTEGRATION_GUIDE.md - Full system architecture
- 📁 src/services/api/bookingApi.js - Booking endpoints
- 📁 src/services/api/paymentApi.js - Payment endpoints
- 📁 src/hooks/useBooking.js - Booking hook
- 📁 src/components/payment/PaymentPage.jsx - Payment component example
- 📁 src/components/profile/BookingsTab.jsx - Bookings display example
