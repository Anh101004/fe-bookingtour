import { useState, useEffect } from 'react';
import { Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { Navbar } from '@/components/common/Navbar';
import PrivateRoute from '@/router/PrivateRoute';
import AdminLayout from '@/components/admin/layout/AdminLayout';
import LoginPage from '@/components/auth/LoginPage';
import RegisterPage from '@/components/auth/RegisterPage';
import ForgotPasswordPage from '@/components/auth/ForgotPasswordPage';
import HomePage from '@/components/home/HomePage';
import ToursPage from '@/components/tours/ToursPage';
import TourDetailPage from '@/components/tours/TourDetailPage';
import FeaturedToursPage from '@/components/tours/FeaturedToursPage';
import AboutPage from '@/components/about/AboutPage';
import ContactPage from '@/components/contact/ContactPage';
import ProfilePage from '@/components/profile/ProfilePage';
import ProfileInfoPage from '@/components/profile/ProfileInfoPage';
import BookingsPage from '@/components/profile/BookingsPage';
import ChangePasswordPage from '@/components/profile/ChangePasswordPage';
import PaymentPage from '@/components/payment/PaymentPage';
import FavoritesPage from '@/components/favorites/FavoritesPage';
import AdminBookingsPage from '@/components/admin/bookings/AdminBookingsPage';
import AdminUsersPage from '@/components/admin/users/AdminUsersPage';
import AdminToursPage from '@/components/admin/tours/AdminToursPage';
import AdminSchedulesPage from '@/components/admin/schedules/AdminSchedulesPage';
import AdminGuidesPage from '@/components/admin/guides/AdminGuidesPage';
import AdminInvoicesPage from '@/components/admin/invoices/AdminInvoicesPage';
import AnalyticsDashboard from '@/components/admin/dashboard/AnalyticsDashboard';
import '@/styles/global.css';

// Pages that hide the top navbar
const NO_NAVBAR = ['/favorites', '/profile/info', '/profile/bookings', '/profile/password'];

export default function App() {
  const [user, setUser] = useState(null);
  const [selectedTour, setSelectedTour] = useState(null);
  const [favs, setFavs] = useState([]);
  const [toast, setToast] = useState(null);
  const location = useLocation();

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const toggleFav = (id) => {
    setFavs(f => f.includes(id) ? f.filter(x => x !== id) : [...f, id]);
  };

  useEffect(() => {
    if (!user) setFavs([]);
  }, [user]);

  const isAuthPage  = ['/auth/login', '/auth/register', '/auth/forgot'].includes(location.pathname);
  const isAdminPage = location.pathname.startsWith('/admin');
  const hideNavbar  = isAuthPage || isAdminPage || NO_NAVBAR.includes(location.pathname);

  return (
    <div style={{ width: '100%', minHeight: '100vh', background: '#F7F4EE' }}>
      <Toaster position="top-right" reverseOrder={false} />

      {!hideNavbar && <Navbar user={user} setUser={setUser} />}

      <Routes>
        <Route path="/" element={<Navigate to="/home" replace />} />

        {/* Public */}
        <Route path="/home"    element={<HomePage user={user} setSelectedTour={setSelectedTour} favs={favs} toggleFav={toggleFav} showToast={showToast} />} />
        <Route path="/tours"   element={<ToursPage user={user} setSelectedTour={setSelectedTour} favs={favs} toggleFav={toggleFav} showToast={showToast} />} />
        <Route path="/tours/featured" element={<FeaturedToursPage user={user} setSelectedTour={setSelectedTour} favs={favs} toggleFav={toggleFav} showToast={showToast} />} />
        <Route path="/tours/:tourId"  element={<TourDetailPage user={user} favs={favs} toggleFav={toggleFav} showToast={showToast} />} />
        <Route path="/about"   element={<AboutPage setSelectedTour={setSelectedTour} />} />
        <Route path="/contact" element={<ContactPage />} />

        {/* Profile — old tab-based page kept for fallback */}
        <Route path="/profile"           element={<ProfilePage user={user} setUser={setUser} showToast={showToast} />} />

        {/* Profile — new standalone pages (no navbar) */}
        <Route path="/profile/info"      element={<ProfileInfoPage user={user} setUser={setUser} showToast={showToast} />} />
        <Route path="/profile/bookings"  element={<BookingsPage user={user} showToast={showToast} />} />
        <Route path="/profile/password"  element={<ChangePasswordPage user={user} setUser={setUser} showToast={showToast} />} />

        {/* Favorites (no navbar) */}
        <Route path="/favorites" element={<FavoritesPage user={user} showToast={showToast} />} />

        {/* Payment */}
        <Route path="/payment/:bookingId" element={<PaymentPage />} />

        {/* Auth */}
        <Route path="/auth/login"    element={<LoginPage setUser={setUser} showToast={showToast} />} />
        <Route path="/auth/register" element={<RegisterPage setUser={setUser} showToast={showToast} />} />
        <Route path="/auth/forgot"   element={<ForgotPasswordPage showToast={showToast} />} />

        {/* Admin */}
        <Route path="/admin" element={<PrivateRoute adminOnly><AdminLayout><AnalyticsDashboard /></AdminLayout></PrivateRoute>} />
        <Route path="/admin/dashboard" element={<PrivateRoute adminOnly><AdminLayout><AnalyticsDashboard /></AdminLayout></PrivateRoute>} />
        <Route path="/admin/bookings"  element={<PrivateRoute adminOnly><AdminLayout><AdminBookingsPage /></AdminLayout></PrivateRoute>} />
        <Route path="/admin/users"     element={<PrivateRoute adminOnly><AdminLayout><AdminUsersPage /></AdminLayout></PrivateRoute>} />
        <Route path="/admin/tours"     element={<PrivateRoute adminOnly><AdminLayout><AdminToursPage /></AdminLayout></PrivateRoute>} />
        <Route path="/admin/schedules" element={<PrivateRoute adminOnly><AdminLayout><AdminSchedulesPage /></AdminLayout></PrivateRoute>} />
        <Route path="/admin/guides"    element={<PrivateRoute adminOnly><AdminLayout><AdminGuidesPage showToast={showToast} /></AdminLayout></PrivateRoute>} />
        <Route path="/admin/invoices"  element={<PrivateRoute adminOnly><AdminLayout><AdminInvoicesPage /></AdminLayout></PrivateRoute>} />
      </Routes>

      {toast && <div className="toast">✓ {toast}</div>}
    </div>
  );
}
