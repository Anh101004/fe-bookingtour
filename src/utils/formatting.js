// Format Vietnamese currency
export const fmt = (n) => {
  const num = typeof n === 'string' ? parseFloat(n) : n;
  if (!num || isNaN(num)) return "0 ₫";
  return new Intl.NumberFormat("vi-VN").format(num) + " ₫";
};

// Render star rating
export const renderStars = (r) => {
  const filled = "★".repeat(Math.round(r));
  const empty = "☆".repeat(5 - Math.round(r));
  return filled + empty;
};

// Format date
export const formatDate = (date) => {
  return new Date(date).toLocaleDateString("vi-VN");
};

// Get token from localStorage
export const getToken = () => {
  return localStorage.getItem("access_token");
};

// Set token to localStorage
export const setToken = (token) => {
  localStorage.setItem("access_token", token);
};

// Remove token from localStorage
export const removeToken = () => {
  localStorage.removeItem("access_token");
};

// Get user from localStorage
export const getStoredUser = () => {
  const user = localStorage.getItem("user");
  return user ? JSON.parse(user) : null;
};

// Set user to localStorage
export const setStoredUser = (user) => {
  localStorage.setItem("user", JSON.stringify(user));
};

// Remove user from localStorage
export const removeStoredUser = () => {
  localStorage.removeItem("user");
};
