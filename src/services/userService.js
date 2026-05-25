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

// Get my profile - GET /api/users/me (requires auth)
// Response: UserResponse
export const getMyProfile = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/users/me`, {
      method: 'GET',
      headers: { ...getAuthHeader(), 'Content-Type': 'application/json' },
    });
    return handleResponse(response);
  } catch (err) {
    throw handleFetchError(err);
  }
};

// Update my profile - PUT /api/users/me (requires auth)
// Request: UpdateProfileRequest { fullName, phone, ... }
// Response: UserResponse
export const updateMyProfile = async (updateData) => {
  try {
    const response = await fetch(`${API_BASE_URL}/users/me`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify(updateData),
    });
    return handleResponse(response);
  } catch (err) {
    throw handleFetchError(err);
  }
};

// Upload avatar - POST /api/users/me/avatar (requires auth, multipart)
// Response: UserResponse
export const uploadAvatar = async (file) => {
  try {
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch(`${API_BASE_URL}/users/me/avatar`, {
      method: 'POST',
      headers: getAuthHeader(),
      body: formData,
    });
    return handleResponse(response);
  } catch (err) {
    throw handleFetchError(err);
  }
};

// Get all users - GET /api/users (ADMIN only)
// Response: List<UserResponse>
export const getAllUsers = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/users`, {
      method: 'GET',
      headers: { ...getAuthHeader(), 'Content-Type': 'application/json' },
    });
    return handleResponse(response);
  } catch (err) {
    throw handleFetchError(err);
  }
};

// Get user by ID - GET /api/users/{userId} (ADMIN only)
// Response: UserResponse
export const getUserById = async (userId) => {
  try {
    const response = await fetch(`${API_BASE_URL}/users/${userId}`, {
      method: 'GET',
      headers: { ...getAuthHeader(), 'Content-Type': 'application/json' },
    });
    return handleResponse(response);
  } catch (err) {
    throw handleFetchError(err);
  }
};

// Toggle user active - PATCH /api/users/{userId}/active (ADMIN only)
// Query: isActive=true/false
// Response: UserResponse
export const toggleUserActive = async (userId, isActive) => {
  try {
    const response = await fetch(
      `${API_BASE_URL}/users/${userId}/active?isActive=${isActive}`,
      {
        method: 'PATCH',
        headers: { ...getAuthHeader(), 'Content-Type': 'application/json' },
      }
    );
    return handleResponse(response);
  } catch (err) {
    throw handleFetchError(err);
  }
};
