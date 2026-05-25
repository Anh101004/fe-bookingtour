## How to Wire Everything Together in App.jsx

### Current App Structure

```javascript
// src/App.jsx
import { useState, useEffect } from 'react';
import { Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { Navbar, Footer } from '@/components/common/Navbar';
import LoginPage from '@/components/auth/LoginPage';
import RegisterPage from '@/components/auth/RegisterPage';
import ForgotPasswordPage from '@/components/auth/ForgotPasswordPage';
import HomePage from '@/components/home/HomePage';
import ToursPage from '@/components/tours/ToursPage';
import TourDetailPage from '@/components/tours/TourDetailPage';  // ✓ Has booking form
import FeaturedToursPage from '@/components/tours/FeaturedToursPage';
import AboutPage from '@/components/about/AboutPage';
import ContactPage from '@/components/contact/ContactPage';
import ProfilePage from '@/components/profile/ProfilePage';
import '@/styles/global.css';

export default function App() {
  const [user, setUser] = useState(null);
  const [selectedTour, setSelectedTour] = useState(null);
  const [favs, setFavs] = useState([]);
  const [toast, setToast] = useState(null);
  const location = useLocation();

  // ... existing code ...

  return (
    <div style={{ width: '100%', minHeight: '100vh', background: '#F7F4EE' }}>
      {!isAuthPage && (
        <Navbar user={user} setUser={setUser} />
      )}

      <Routes>
        {/* ... existing routes ... */}
        
        {/* NEW: Add these routes */}
        <Route path="/payment/:bookingId" element={<PaymentPage user={user} showToast={showToast} />} />
        
      </Routes>

      {toast && <div className="toast">✓ {toast}</div>}
    </div>
  );
}
```

---

## Setup Instructions

### Step 1: Create API Service Files

```
✅ Already created:
   src/services/api/bookingApi.js
   src/services/api/paymentApi.js
```

### Step 2: Create Hook

```
✅ Already created:
   src/hooks/useBooking.js
```

### Step 3: Create Payment Component

```
✅ Already created:
   src/components/payment/PaymentPage.jsx
```

### Step 4: Update TourDetailPage

```
✅ Already updated with:
   - Import bookingApi
   - Booking form with guest count
   - "Đặt tour" button that calls createBooking API
   - Toast notifications
   - Redirect to profile after booking
```

### Step 5: Create Bookings Tab in Profile

```
✅ Already created:
   src/components/profile/BookingsTab.jsx
   - Shows list of user's bookings
   - Displays payment summary for each booking
   - Shows payment history
   - Shows action buttons (pay, download invoice)
```

### Step 6: Update App.jsx Routes

Add these imports to App.jsx:

```javascript
// Add at top of App.jsx
import PaymentPage from '@/components/payment/PaymentPage';
import BookingsTab from '@/components/profile/BookingsTab';

// In the <Routes> section, add:
<Route path="/payment/:bookingId" element={<PaymentPage user={user} showToast={showToast} />} />
```

### Step 7: Update ProfilePage to Use BookingsTab

```javascript
// In src/components/profile/ProfilePage.jsx

import BookingsTab from './BookingsTab';
import NotificationsTab from './NotificationsTab';
import FavoritesTab from './FavoritesTab';
import SettingsTab from './SettingsTab';

export default function ProfilePage({ user, setUser, showToast }) {
  const [tab, setTab] = useState('bookings');

  const menuItems = [
    { id: 'bookings', icon: '🧳', label: 'Đơn đặt tour' },
    { id: 'notifications', icon: '🔔', label: 'Thông báo', badge: 2 },
    { id: 'favorites', icon: '❤️', label: 'Tour yêu thích' },
    { id: 'settings', icon: '⚙️', label: 'Cài đặt tài khoản' },
  ];

  return (
    <div className="page" style={{ background: 'var(--cream)' }}>
      <div style={{ background: 'linear-gradient(135deg, var(--navy) 0%, #152847 100%)', padding: '40px 0 32px' }}>
        <div className="container">
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 32, color: 'white' }}>Tài khoản của tôi</h1>
        </div>
      </div>
      
      <div className="container">
        <div className="profile-layout">
          <aside>
            <div className="profile-card">
              <div className="profile-avatar">{user?.name?.[0] || "U"}</div>
              <div className="profile-name">{user?.name}</div>
              <div className="profile-email">{user?.email}</div>
            </div>
            <div className="profile-menu">
              {menuItems.map(m => (
                <button key={m.id} className={`profile-menu-item${tab === m.id ? " active" : ""}`} onClick={() => setTab(m.id)}>
                  <span>{m.icon}</span>
                  {m.label}
                  {m.badge && <span style={{ marginLeft: "auto", background: "var(--teal)", color: "white", fontSize: 11, borderRadius: "50%", width: 20, height: 20, display: "flex", alignItems: "center", justifyContent: "center" }}>{m.badge}</span>}
                </button>
              ))}
            </div>
          </aside>

          <main>
            {tab === 'bookings' && <BookingsTab />}
            {tab === 'notifications' && <NotificationsTab />}
            {tab === 'favorites' && <FavoritesTab />}
            {tab === 'settings' && <SettingsTab />}
          </main>
        </div>
      </div>
      
      <Footer setPage={() => {}} />
    </div>
  );
}
```

---

## Complete User Journey

### 1. User Views Tour
```
HomePage/ToursPage
  → Click tour card
  → TourDetailPage loads
    - Shows tour info
    - Shows schedules
    - Shows reviews
```

### 2. User Books Tour
```
TourDetailPage
  → Select schedule from list
  → Enter guest count
  → See total price & deposit
  → Click "Đặt tour"
  → bookingApi.createBooking() is called
    - Backend validates & creates booking
    - Returns bookingCode & amounts
  → Show success toast
  → Navigate to ProfilePage
```

### 3. User Makes Payment
```
ProfilePage (Bookings Tab)
  → See list of bookings
  → Click "Thanh toán" button
  → Navigate to PaymentPage
  → Select payment amount (deposit/remaining)
  → Choose payment method (bank transfer, card, etc)
  → Click "Xác nhận thanh toán"
  → paymentApi.createPayment() is called
    - Backend validates & creates payment
    - Returns paymentId with status=PENDING
  → Show payment instructions
  → Navigate back to profile
```

### 4. Admin Confirms Payment
```
Admin Dashboard (not shown in frontend)
  → Receives notification of pending payment
  → Verifies bank transfer
  → Calls confirmPayment API (admin only)
    - Backend updates payment.status = PAID
    - Backend updates booking.paidAmount
    - Backend sends notification to customer
  → Booking status auto-updates to CONFIRMED
```

### 5. User Sees Updated Booking
```
ProfilePage (Bookings Tab)
  → Booking status shows CONFIRMED
  → Payment history shows completed payment
  → Remaining amount updated to 0 (if full payment)
  → Can now view invoice, cancel, etc
```

---

## Environment Setup

### .env File Configuration

```env
# API Base URL
VITE_API_BASE_URL=http://localhost:8080
VITE_API_TIMEOUT=30000

# Features
VITE_ENABLE_BOOKING=true
VITE_ENABLE_PAYMENT=true

# Notification
VITE_TOAST_DURATION=3000
```

### vite.config.js with API Proxy

```javascript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, '/api'),
      },
    },
  },
})
```

---

## Testing the Integration

### 1. Test Booking Creation
```
1. Go to tour detail page
2. Select schedule
3. Change guest count
4. Verify total price updates
5. Click "Đặt tour"
6. Check browser DevTools → Network tab
7. Should see POST /api/bookings request
8. Response should have bookingCode & amounts
9. Should see success toast
10. Should redirect to profile
```

### 2. Test Payment Creation
```
1. Go to ProfilePage → Bookings tab
2. Click "Thanh toán" on a booking
3. Select payment amount
4. Choose payment method
5. Click "Xác nhận thanh toán"
6. Check browser DevTools → Network tab
7. Should see POST /api/payments request
8. Response should have paymentId with status=PENDING
9. Should show payment instructions
```

### 3. Test with Backend
```
1. Start Spring Boot backend on :8080
2. Start React frontend on :5173
3. Make sure API_BASE_URL in .env points to :8080
4. Test booking creation
5. Check backend logs for incoming requests
6. Verify booking created in database
7. Test payment creation
8. Verify payment created with status=PENDING
```

---

## File Structure Summary

```
src/
├── services/
│   ├── axiosClient.js (handles authentication)
│   └── api/
│       ├── tourApi.js (existing)
│       ├── scheduleApi.js (existing)
│       ├── bookingApi.js ✨ NEW
│       ├── paymentApi.js ✨ NEW
│       └── reviewApi.js (existing)
├── hooks/
│   ├── useAuth.js (existing)
│   ├── useToast.js (existing)
│   └── useBooking.js ✨ NEW
├── components/
│   ├── tours/
│   │   └── TourDetailPage.jsx ✨ UPDATED (booking form integrated)
│   ├── profile/
│   │   ├── ProfilePage.jsx ✨ UPDATED (add BookingsTab route)
│   │   └── BookingsTab.jsx ✨ NEW (shows bookings & payments)
│   ├── payment/
│   │   └── PaymentPage.jsx ✨ NEW (payment form)
│   └── ...
├── App.jsx ✨ UPDATED (add PaymentPage route)
└── ...
```

---

## Debugging Commands

```javascript
// In browser console while on ProfilePage:
const { bookings } = require('@/hooks/useBooking').default();
console.log(bookings);  // See all bookings

// Check if token is saved:
console.log(localStorage.getItem('TOKEN_KEY'));

// Check API request:
// 1. Open DevTools (F12)
// 2. Go to Network tab
// 3. Filter by XHR
// 4. Perform action (e.g., create booking)
// 5. See request/response in DevTools

// Test API directly in console:
const bookingApi = require('@/services/api/bookingApi');
bookingApi.getMyBookings().then(console.log);

// See all available methods:
console.log(Object.keys(require('@/services/api/bookingApi')));
```

---

## Common Issues & Solutions

### Issue: "401 Unauthorized" on API calls
**Solution:** Token not in localStorage or expired
```javascript
// Check in console:
localStorage.getItem('TOKEN_KEY')  // Should have a token value
```

### Issue: CORS error
**Solution:** Backend CORS not configured
```javascript
// Make sure backend has:
@CrossOrigin(origins = "http://localhost:5173")
```

### Issue: API calls succeed but no data in UI
**Solution:** State not updating
```javascript
// In component, verify:
console.log('Bookings state:', bookings);  // Should have data
console.log('Loading state:', loading);    // Should be false
```

### Issue: Redirect not working after booking
**Solution:** useNavigate hook not in Router context
```javascript
// Make sure component is inside <BrowserRouter>
// And using useNavigate() hook correctly
navigate('/profile?tab=bookings');
```

---

## Next Steps

1. ✅ API Services created (bookingApi, paymentApi)
2. ✅ Hooks created (useBooking)
3. ✅ Components created (PaymentPage, BookingsTab)
4. ✅ TourDetailPage updated with booking form
5. ⏳ Update App.jsx routes
6. ⏳ Update ProfilePage to use BookingsTab
7. ⏳ Test full flow
8. ⏳ Handle edge cases (errors, validations)
9. ⏳ Add loading states
10. ⏳ Polish UI/UX
