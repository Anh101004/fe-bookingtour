import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import useAuth from "../../hooks/useAuth";

const LoginForm = () => {
  const { login, loading, error, resetError } = useAuth();

  const [form, setForm] = useState({ username: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    return () => resetError();
  }, [resetError]);

  const validate = () => {
    const errors = {};
    if (!form.username) errors.username = "Tên người dùng không được để trống";
    if (!form.password) errors.password = "Mật khẩu không được để trống";
    else if (form.password.length < 6) errors.password = "Mật khẩu tối thiểu 6 ký tự";
    return errors;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) setFieldErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = validate();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }
    await login(form);
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {/* Server error */}
      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 flex items-start gap-3 text-sm">
          <svg className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          <p className="text-red-800 font-medium">{error}</p>
        </div>
      )}

      {/* Username Input */}
      <div>
        <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-2">
          Tên người dùng
        </label>
        <input
          id="username"
          name="username"
          type="text"
          autoComplete="username"
          value={form.username}
          onChange={handleChange}
          placeholder="your_username"
          className={`w-full px-4 py-3 border-2 rounded-lg outline-none transition-colors ${
            fieldErrors.username
              ? "border-red-300 bg-red-50 focus:border-red-500"
              : "border-gray-200 bg-gray-50 focus:border-emerald-500"
          }`}
        />
        {fieldErrors.username && (
          <p className="mt-1 text-xs text-red-600 font-medium">{fieldErrors.username}</p>
        )}
      </div>

      {/* Password Input */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label htmlFor="password" className="block text-sm font-medium text-gray-700">
            Mật khẩu
          </label>
          <Link
            to="/auth/forgot-password"
            className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 transition-colors"
          >
            Quên mật khẩu?
          </Link>
        </div>
        <div className="relative">
          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            value={form.password}
            onChange={handleChange}
            placeholder="••••••••"
            className={`w-full px-4 py-3 border-2 rounded-lg outline-none transition-colors pr-12 ${
              fieldErrors.password
                ? "border-red-300 bg-red-50 focus:border-red-500"
                : "border-gray-200 bg-gray-50 focus:border-emerald-500"
            }`}
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 transition-colors"
            aria-label="Toggle password visibility"
          >
            {showPassword ? "👁️" : "👁️‍🗨️"}
          </button>
        </div>
        {fieldErrors.password && (
          <p className="mt-1 text-xs text-red-600 font-medium">{fieldErrors.password}</p>
        )}
      </div>

      {/* Remember Me */}
      <div className="flex items-center gap-2">
        <input
          id="remember"
          type="checkbox"
          className="w-4 h-4 rounded border-gray-300 text-emerald-600 cursor-pointer"
        />
        <label htmlFor="remember" className="text-sm text-gray-600 cursor-pointer">
          Ghi nhớ đăng nhập
        </label>
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={loading}
        className="w-full py-3 px-4 mt-6 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold transition-colors flex items-center justify-center gap-2"
      >
        {loading ? (
          <>
            <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Đang đăng nhập...
          </>
        ) : (
          "Đăng nhập"
        )}
      </button>


    </form>
  );
};

export default LoginForm;