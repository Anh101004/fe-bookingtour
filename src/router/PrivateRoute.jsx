import { Navigate, useLocation } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { selectIsLoggedIn, selectIsAdmin } from '@/store/slices/authSlice'

/**
 * Bảo vệ route:
 *   <PrivateRoute />              – chỉ cần đăng nhập
 *   <PrivateRoute adminOnly />    – cần role ADMIN
 */
const PrivateRoute = ({ children, adminOnly = false }) => {
  const isLoggedIn = useSelector(selectIsLoggedIn)
  const isAdmin    = useSelector(selectIsAdmin)
  const location   = useLocation()

  if (!isLoggedIn)
    return <Navigate to="/auth/login" state={{ from: location }} replace />

  if (adminOnly && !isAdmin)
    return <Navigate to="/home" replace />

  return children
}

export default PrivateRoute