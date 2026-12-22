import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/auth.store.js';

// Public pages
import HomePage from './pages/public/HomePage.jsx';
import MenuPage from './pages/public/MenuPage.jsx';
import TableAuthPage from './pages/public/TableAuthPage.jsx';
import TableOrderPage from './pages/public/TableOrderPage.jsx';
import DeliveryOrderPage from './pages/public/DeliveryOrderPage.jsx';
import OrderTrackingPage from './pages/public/OrderTrackingPage.jsx';
import PaymentProofPage from './pages/public/PaymentProofPage.jsx';
import OrderConfirmationPage from './pages/public/OrderConfirmationPage.jsx';
import RatingPage from './pages/public/RatingPage.jsx';
import LoginPage from './pages/auth/LoginPage.jsx';
import RegisterPage from './pages/auth/RegisterPage.jsx';

// Protected dashboards
import WaiterDashboard from './pages/waiter/WaiterDashboard.jsx';
import KitchenDashboard from './pages/kitchen/KitchenDashboard.jsx';
import DriverDashboard from './pages/driver/DriverDashboard.jsx';
import AdminDashboard from './pages/admin/AdminDashboard.jsx';

import ProtectedRoute from './components/ProtectedRoute.jsx';

export default function App() {
  const { user } = useAuthStore();

  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<HomePage />} />
      <Route path="/menu" element={<MenuPage />} />
      {/* Table auth: QR scan lands here first, then redirects to /order */}
      <Route path="/table/:qrToken" element={<TableAuthPage />} />
      <Route path="/table/:qrToken/order" element={<TableOrderPage />} />
      {/* Manual table code entry (no token in URL) */}
      <Route path="/dine-in" element={<TableAuthPage />} />
      <Route path="/delivery" element={<DeliveryOrderPage />} />
      <Route path="/order/:orderId/track" element={<OrderTrackingPage />} />
      <Route path="/order/:orderId/payment" element={<PaymentProofPage />} />
      <Route path="/order/:orderId/confirmed" element={<OrderConfirmationPage />} />
      <Route path="/order/:orderId/rate" element={<RatingPage />} />

      {/* Auth */}
      <Route path="/login" element={user ? <Navigate to={getDashboard(user.role)} replace /> : <LoginPage />} />
      <Route path="/register" element={user ? <Navigate to="/" replace /> : <RegisterPage />} />

      {/* Role dashboards */}
      <Route path="/waiter/*" element={
        <ProtectedRoute roles={['WAITER']}>
          <WaiterDashboard />
        </ProtectedRoute>
      } />
      <Route path="/kitchen/*" element={
        <ProtectedRoute roles={['KITCHEN']}>
          <KitchenDashboard />
        </ProtectedRoute>
      } />
      <Route path="/driver/*" element={
        <ProtectedRoute roles={['DRIVER']}>
          <DriverDashboard />
        </ProtectedRoute>
      } />
      <Route path="/admin/*" element={
        <ProtectedRoute roles={['ADMIN']}>
          <AdminDashboard />
        </ProtectedRoute>
      } />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function getDashboard(role) {
  const map = { ADMIN: '/admin', WAITER: '/waiter', KITCHEN: '/kitchen', DRIVER: '/driver' };
  return map[role] || '/';
}
