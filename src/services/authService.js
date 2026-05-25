import { API_BASE_URL, TOKEN_KEY } from '@/constants/appConstants';

const getAuthHeader = () => {
  const token = localStorage.getItem(TOKEN_KEY);
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const handleResponse = async (response) => {
  try {
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || 'Lỗi từ máy chủ');
    }
    return data.data;
  } catch (err) {
    if (err instanceof SyntaxError) {
      throw new Error('Máy chủ không phản hồi');
    }
    throw err;
  }
};

const handleFetchError = (err) => {
  if (err instanceof TypeError) {
    return new Error('Không thể kết nối tới máy chủ. Vui lòng kiểm tra backend');
  }
  return err;
};

// Register - POST /api/auth/register
// Request: { username, email, fullName, password, phone }
// Response: UserResponse
export const register = async (registerData) => {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(registerData),
    });
    return handleResponse(response);
  } catch (err) {
    throw handleFetchError(err);
  }
};

// Login - POST /api/auth/login
// Request: { username, password }
// Response: LoginResponse { token: TokenResponse, user: UserResponse }
export const login = async (credentials) => {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials),
    });
    const data = await handleResponse(response);
    
    // Save tokens and user
    if (data.token?.accessToken) {
      localStorage.setItem(TOKEN_KEY, data.token.accessToken);
      localStorage.setItem('refreshToken', data.token.refreshToken);
    }
    if (data.user) {
      localStorage.setItem('user', JSON.stringify(data.user));
    }
    return data;
  } catch (err) {
    throw handleFetchError(err);
  }
};

// Logout - POST /api/auth/logout (requires auth)
export const logout = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/logout`, {
      method: 'POST',
      headers: { ...getAuthHeader(), 'Content-Type': 'application/json' },
    });
    
    if (response.ok) {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
    }
    return handleResponse(response);
  } catch (err) {
    throw handleFetchError(err);
  }
};

// Refresh token - POST /api/auth/refresh
// Request: { refreshToken }
// Response: TokenResponse { accessToken, refreshToken, expiresIn }
export const refreshToken = async (refreshTokenValue) => {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: refreshTokenValue }),
    });
    const data = await handleResponse(response);
    
    if (data.accessToken) {
      localStorage.setItem(TOKEN_KEY, data.accessToken);
      localStorage.setItem('refreshToken', data.refreshToken);
    }
    return data;
  } catch (err) {
    throw handleFetchError(err);
  }
};

// Forgot password - POST /api/auth/forgot-password
// Request: { email }
// Response: null (just sends OTP to email)
export const forgotPassword = async (email) => {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    return handleResponse(response);
  } catch (err) {
    throw handleFetchError(err);
  }
};

// Reset password - POST /api/auth/reset-password
// Request: { email, otp, newPassword, confirmPassword }
// Response: null
export const resetPassword = async (resetData) => {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(resetData),
    });
    return handleResponse(response);
  } catch (err) {
    throw handleFetchError(err);
  }
};

// Change password - PUT /api/auth/change-password (requires auth)
// Request: { oldPassword, newPassword, confirmPassword }
// Response: null
export const changePassword = async (changeData) => {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/change-password`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify(changeData),
    });
    return handleResponse(response);
  } catch (err) {
    throw handleFetchError(err);
  }
};
