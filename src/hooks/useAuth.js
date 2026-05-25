import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
  loginThunk, logoutThunk, registerThunk,
  updateProfileThunk, uploadAvatarThunk, changePasswordThunk,
  forgotPasswordThunk, resetPasswordThunk,
  selectUser, selectAuthLoading, selectAuthError, selectIsLoggedIn, selectIsAdmin,
  clearError,
} from '@/store/slices/authSlice'

export const useAuth = () => {
  const dispatch  = useDispatch()
  const navigate  = useNavigate()
  const user      = useSelector(selectUser)
  const loading   = useSelector(selectAuthLoading)
  const error     = useSelector(selectAuthError)
  const isLoggedIn = useSelector(selectIsLoggedIn)
  const isAdmin    = useSelector(selectIsAdmin)

  const handleLogin = async (data) => {
    const result = await dispatch(loginThunk(data))
    if (loginThunk.fulfilled.match(result)) {
      toast.success('Đăng nhập thành công!')
      navigate(result.payload.role === 'ADMIN' ? '/admin' : '/')
    } else {
      toast.error(result.payload)
    }
  }

  const handleRegister = async (data) => {
    const result = await dispatch(registerThunk(data))
    if (registerThunk.fulfilled.match(result)) {
      toast.success('Đăng ký thành công! Vui lòng đăng nhập.')
      navigate('/auth/login')
    } else {
      toast.error(result.payload)
    }
  }

  const handleLogout = async () => {
    await dispatch(logoutThunk())
    toast.success('Đã đăng xuất')
    navigate('/auth/login')
  }

  const handleUpdateProfile = async (data) => {
    const result = await dispatch(updateProfileThunk(data))
    if (updateProfileThunk.fulfilled.match(result)) {
      toast.success('Cập nhật thông tin thành công!')
      return true
    } else {
      toast.error(result.payload)
      return false
    }
  }

  const handleUploadAvatar = async (file) => {
    const result = await dispatch(uploadAvatarThunk(file))
    if (uploadAvatarThunk.fulfilled.match(result)) {
      toast.success('Cập nhật ảnh đại diện thành công!')
    } else {
      toast.error(result.payload)
    }
  }

  const handleChangePassword = async (data) => {
    const result = await dispatch(changePasswordThunk(data))
    if (changePasswordThunk.fulfilled.match(result)) {
      toast.success('Đổi mật khẩu thành công! Vui lòng đăng nhập lại.')
      navigate('/auth/login')
      return true
    } else {
      toast.error(result.payload)
      return false
    }
  }

  const handleForgotPassword = async (data) => {
    const result = await dispatch(forgotPasswordThunk(data))
    if (forgotPasswordThunk.fulfilled.match(result)) {
      toast.success('OTP đã gửi đến email của bạn!')
      return true
    } else {
      toast.error(result.payload)
      return false
    }
  }

  const handleResetPassword = async (data) => {
    const result = await dispatch(resetPasswordThunk(data))
    if (resetPasswordThunk.fulfilled.match(result)) {
      toast.success('Đặt lại mật khẩu thành công!')
      navigate('/auth/login')
      return true
    } else {
      toast.error(result.payload)
      return false
    }
  }

  return {
    user, loading, error, isLoggedIn, isAdmin,
    clearError: () => dispatch(clearError()),
    login:           handleLogin,
    register:        handleRegister,
    logout:          handleLogout,
    updateProfile:   handleUpdateProfile,
    uploadAvatar:    handleUploadAvatar,
    changePassword:  handleChangePassword,
    forgotPassword:  handleForgotPassword,
    resetPassword:   handleResetPassword,
  }
}

export default useAuth