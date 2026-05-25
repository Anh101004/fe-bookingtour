import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import * as authApi from '@/services/api/authApi'
import { TOKEN_KEY, REFRESH_TOKEN_KEY, USER_KEY } from '@/constants/appConstants'

// ── Helpers ──────────────────────────────────────────────────
const saveTokens = ({ accessToken, refreshToken }) => {
  localStorage.setItem(TOKEN_KEY, accessToken)
  if (refreshToken) localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken)
}

const clearTokens = () => {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(REFRESH_TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
}

const loadUser = () => {
  try { return JSON.parse(localStorage.getItem(USER_KEY)) } catch { return null }
}

// ── Async thunks ──────────────────────────────────────────────

export const registerThunk = createAsyncThunk(
  'auth/register',
  async (data, { rejectWithValue }) => {
    try {
      return await authApi.register(data)
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Đăng ký thất bại')
    }
  }
)

export const loginThunk = createAsyncThunk(
  'auth/login',
  async (data, { rejectWithValue }) => {
    try {
      const res = await authApi.login(data)   // { accessToken, refreshToken, user }
      saveTokens(res)
      localStorage.setItem(USER_KEY, JSON.stringify(res.user))
      return res.user
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Sai tên đăng nhập hoặc mật khẩu')
    }
  }
)

export const logoutThunk = createAsyncThunk(
  'auth/logout',
  async (_, { rejectWithValue }) => {
    try {
      await authApi.logout()
    } catch (_) {
      // Dù API lỗi vẫn xóa local
    } finally {
      clearTokens()
    }
  }
)

export const getMyProfileThunk = createAsyncThunk(
  'auth/getMyProfile',
  async (_, { rejectWithValue }) => {
    try {
      return await authApi.getMyProfile()
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Không thể tải thông tin')
    }
  }
)

export const updateProfileThunk = createAsyncThunk(
  'auth/updateProfile',
  async (data, { rejectWithValue }) => {
    try {
      const user = await authApi.updateMyProfile(data)
      localStorage.setItem(USER_KEY, JSON.stringify(user))
      return user
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Cập nhật thất bại')
    }
  }
)

export const uploadAvatarThunk = createAsyncThunk(
  'auth/uploadAvatar',
  async (file, { rejectWithValue }) => {
    try {
      const user = await authApi.uploadAvatar(file)
      localStorage.setItem(USER_KEY, JSON.stringify(user))
      return user
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Upload ảnh thất bại')
    }
  }
)

export const changePasswordThunk = createAsyncThunk(
  'auth/changePassword',
  async (data, { rejectWithValue }) => {
    try {
      await authApi.changePassword(data)
      clearTokens()
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Đổi mật khẩu thất bại')
    }
  }
)

export const forgotPasswordThunk = createAsyncThunk(
  'auth/forgotPassword',
  async (data, { rejectWithValue }) => {
    try {
      await authApi.forgotPassword(data)
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Gửi OTP thất bại')
    }
  }
)

export const resetPasswordThunk = createAsyncThunk(
  'auth/resetPassword',
  async (data, { rejectWithValue }) => {
    try {
      await authApi.resetPassword(data)
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Đặt lại mật khẩu thất bại')
    }
  }
)

// ── Slice ─────────────────────────────────────────────────────
const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user:    loadUser(),
    loading: false,
    error:   null,
  },
  reducers: {
    clearError: (state) => { state.error = null },
    setUser:    (state, { payload }) => { state.user = payload },
  },
  extraReducers: (builder) => {
    const pending  = (state)          => { state.loading = true;  state.error = null }
    const rejected = (state, { payload }) => { state.loading = false; state.error = payload }

    builder
      // login
      .addCase(loginThunk.pending,          pending)
      .addCase(loginThunk.fulfilled,        (state, { payload }) => { state.loading = false; state.user = payload })
      .addCase(loginThunk.rejected,         rejected)
      // logout
      .addCase(logoutThunk.fulfilled,       (state) => { state.user = null; state.loading = false })
      // getMyProfile
      .addCase(getMyProfileThunk.pending,   pending)
      .addCase(getMyProfileThunk.fulfilled, (state, { payload }) => { state.loading = false; state.user = payload })
      .addCase(getMyProfileThunk.rejected,  rejected)
      // updateProfile
      .addCase(updateProfileThunk.pending,   pending)
      .addCase(updateProfileThunk.fulfilled, (state, { payload }) => { state.loading = false; state.user = payload })
      .addCase(updateProfileThunk.rejected,  rejected)
      // uploadAvatar
      .addCase(uploadAvatarThunk.pending,   pending)
      .addCase(uploadAvatarThunk.fulfilled, (state, { payload }) => { state.loading = false; state.user = payload })
      .addCase(uploadAvatarThunk.rejected,  rejected)
      // register, changePassword, forgotPassword, resetPassword
      .addMatcher(
        (action) => [
          registerThunk.pending.type,
          changePasswordThunk.pending.type,
          forgotPasswordThunk.pending.type,
          resetPasswordThunk.pending.type,
        ].includes(action.type),
        pending,
      )
      .addMatcher(
        (action) => [
          registerThunk.fulfilled.type,
          changePasswordThunk.fulfilled.type,
          forgotPasswordThunk.fulfilled.type,
          resetPasswordThunk.fulfilled.type,
        ].includes(action.type),
        (state) => { state.loading = false },
      )
      .addMatcher(
        (action) => [
          registerThunk.rejected.type,
          changePasswordThunk.rejected.type,
          forgotPasswordThunk.rejected.type,
          resetPasswordThunk.rejected.type,
        ].includes(action.type),
        rejected,
      )
  },
})

export const { clearError, setUser } = authSlice.actions
export default authSlice.reducer

// ── Selectors ─────────────────────────────────────────────────
export const selectUser        = (s) => s.auth.user
export const selectAuthLoading = (s) => s.auth.loading
export const selectAuthError   = (s) => s.auth.error
export const selectIsLoggedIn  = (s) => !!s.auth.user
export const selectIsAdmin     = (s) => s.auth.user?.role === 'ADMIN'