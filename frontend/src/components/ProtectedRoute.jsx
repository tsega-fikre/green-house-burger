import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/auth.store.js';
import { Leaf } from 'lucide-react';

export default function ProtectedRoute({ 
  children, 
  roles, 
  redirectTo = '/login',
  fallbackPath = '/',
}) {
  const { user, isLoading } = useAuthStore();
  const location = useLocation();

  // Show loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#f0f5f0] to-[#e8f0e8] flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl p-8 shadow-2xl shadow-[#006633]/10 border border-[#006633]/20 text-center max-w-sm w-full">
          <div className="relative w-16 h-16 mx-auto mb-4">
            <div className="absolute inset-0 rounded-full border-4 border-[#006633] border-t-transparent animate-spin"></div>
            <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-[#004d26] animate-spin animation-delay-500"></div>
            <div className="absolute inset-2 rounded-full bg-[#f0f5f0] flex items-center justify-center">
              <Leaf size={20} className="text-[#006633] animate-pulse" />
            </div>
          </div>
          <p className="font-semibold text-gray-700">Verifying access...</p>
          <p className="text-xs text-gray-400 mt-1">Please wait while we check your credentials</p>
        </div>
      </div>
    );
  }

  // Not logged in - redirect to login
  if (!user) {
    return (
      <Navigate 
        to={redirectTo} 
        state={{ from: location.pathname }} 
        replace 
      />
    );
  }

  // Check role access
  if (roles && !roles.includes(user.role)) {
    // Silently redirect to home — don't expose role names or dashboard paths
    return <Navigate to={fallbackPath} replace />;
  }

  // Authorized - render children
  return children;
}