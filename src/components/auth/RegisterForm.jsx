import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import useAuth from "../../hooks/useAuth";

const STEPS = ["Tài khoản", "Cá nhân", "Xác nhận"];

const initialForm = {
  email: "",
  password: "",
  confirmPassword: "",
  fullName: "",
  phone: "",
  address: "",
};

const RegisterForm = () => {
  const { register, loading, error, resetError } = useAuth();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState(initialForm);
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => () => resetError(), []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) setFieldErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validateStep = (s) => {
    const errors = {};
    if (s === 0) {
      if (!form.email) errors.email = "Email không được để trống";
      else if (!/\S+@\S+\.\S+/.test(form.email)) errors.email = "Email không hợp lệ";
      if (!form.password) errors.password = "Mật khẩu không được để trống";
      else if (form.password.length < 6) errors.password = "Mật khẩu tối thiểu 6 ký tự";
      if (!form.confirmPassword) errors.confirmPassword = "Vui lòng xác nhận mật khẩu";
      else if (form.password !== form.confirmPassword) errors.confirmPassword = "Mật khẩu không khớp";
    }
    if (s === 1) {
      if (!form.fullName.trim()) errors.fullName = "Họ tên không được để trống";
      if (!form.phone) errors.phone = "Số điện thoại không được để trống";
      else if (!/^(0[3-9])\d{8}$/.test(form.phone)) errors.phone = "Số điện thoại không hợp lệ";
    }
    return errors;
  };

  const handleNext = () => {
    const errors = validateStep(step);
    if (Object.keys(errors).length > 0) { setFieldErrors(errors); return; }
    setStep((s) => s + 1);
  };

  const handleBack = () => setStep((s) => s - 1);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { confirmPassword, ...payload } = form;
    await register(payload);
  };

  const inputClass = (field) =>
    `w-full rounded-xl border px-4 py-3 text-sm outline-none transition-all
    focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500
    ${fieldErrors[field] ? "border-red-400 bg-red-50" : "border-gray-300 bg-white hover:border-gray-400"}`;

  return (
    <div>
      {/* Step indicators */}
      <div className="flex items-center justify-center gap-0 mb-8">
        {STEPS.map((label, i) => (
          <div key={i} className="flex items-center">
            <div className="flex flex-col items-center gap-1">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all
                  ${i < step ? "bg-emerald-600 text-white" : i === step ? "bg-emerald-600 text-white ring-4 ring-emerald-100" : "bg-gray-100 text-gray-400"}`}
              >
                {i < step ? (
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                ) : (i + 1)}
              </div>
              <span className={`text-xs ${i === step ? "text-emerald-700 font-semibold" : "text-gray-400"}`}>{label}</span>
            </div>
            {i < STEPS.length - 1 && (
              <div className={`h-px w-12 mx-1 mb-4 transition-all ${i < step ? "bg-emerald-500" : "bg-gray-200"}`} />
            )}
          </div>
        ))}
      </div>

      {/* Server error */}
      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700 flex items-center gap-2 mb-5">
          <svg className="w-4 h-4 shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        {/* Step 0: Tài khoản */}
        {step === 0 && (
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
              <input name="email" type="email" value={form.email} onChange={handleChange}
                placeholder="you@example.com" className={inputClass("email")} />
              {fieldErrors.email && <p className="mt-1.5 text-xs text-red-600">{fieldErrors.email}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Mật khẩu</label>
              <div className="relative">
                <input name="password" type={showPassword ? "text" : "password"} value={form.password}
                  onChange={handleChange} placeholder="Tối thiểu 6 ký tự" className={`${inputClass("password")} pr-11`} />
                <button type="button" onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  {showPassword ? (
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
                    </svg>
                  ) : (
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  )}
                </button>
              </div>
              {fieldErrors.password && <p className="mt-1.5 text-xs text-red-600">{fieldErrors.password}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Xác nhận mật khẩu</label>
              <input name="confirmPassword" type="password" value={form.confirmPassword}
                onChange={handleChange} placeholder="Nhập lại mật khẩu" className={inputClass("confirmPassword")} />
              {fieldErrors.confirmPassword && <p className="mt-1.5 text-xs text-red-600">{fieldErrors.confirmPassword}</p>}
            </div>
          </div>
        )}

        {/* Step 1: Thông tin cá nhân */}
        {step === 1 && (
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Họ và tên</label>
              <input name="fullName" type="text" value={form.fullName} onChange={handleChange}
                placeholder="Nguyễn Văn A" className={inputClass("fullName")} />
              {fieldErrors.fullName && <p className="mt-1.5 text-xs text-red-600">{fieldErrors.fullName}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Số điện thoại</label>
              <input name="phone" type="tel" value={form.phone} onChange={handleChange}
                placeholder="0xxxxxxxxx" className={inputClass("phone")} />
              {fieldErrors.phone && <p className="mt-1.5 text-xs text-red-600">{fieldErrors.phone}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Địa chỉ <span className="text-gray-400 font-normal">(tuỳ chọn)</span>
              </label>
              <input name="address" type="text" value={form.address} onChange={handleChange}
                placeholder="Số nhà, đường, phường, quận, tỉnh..." className={inputClass("address")} />
            </div>
          </div>
        )}

        {/* Step 2: Xác nhận */}
        {step === 2 && (
          <div className="rounded-xl border border-gray-200 bg-gray-50 divide-y divide-gray-200 overflow-hidden text-sm">
            {[
              ["Email", form.email],
              ["Họ và tên", form.fullName],
              ["Số điện thoại", form.phone],
              ["Địa chỉ", form.address || "—"],
            ].map(([label, value]) => (
              <div key={label} className="flex px-4 py-3 gap-4">
                <span className="text-gray-500 w-32 shrink-0">{label}</span>
                <span className="font-medium text-gray-800 break-all">{value}</span>
              </div>
            ))}
          </div>
        )}

        {/* Navigation buttons */}
        <div className={`flex gap-3 mt-6 ${step > 0 ? "justify-between" : ""}`}>
          {step > 0 && (
            <button type="button" onClick={handleBack}
              className="flex-1 rounded-xl border border-gray-300 text-gray-700 font-semibold py-3 text-sm hover:bg-gray-50 transition-all">
              ← Quay lại
            </button>
          )}

          {step < STEPS.length - 1 ? (
            <button type="button" onClick={handleNext}
              className="flex-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] text-white font-semibold py-3 text-sm transition-all shadow-sm">
              Tiếp theo →
            </button>
          ) : (
            <button type="submit" disabled={loading}
              className="flex-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed
                text-white font-semibold py-3 text-sm transition-all flex items-center justify-center gap-2 shadow-sm">
              {loading && (
                <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              )}
              {loading ? "Đang đăng ký..." : "Hoàn tất đăng ký"}
            </button>
          )}
        </div>

        {step === 0 && (
          <p className="text-center text-sm text-gray-500 mt-5">
            Đã có tài khoản?{" "}
            <Link to="/auth/login" className="font-semibold text-emerald-600 hover:text-emerald-700">
              Đăng nhập
            </Link>
          </p>
        )}
      </form>
    </div>
  );
};

export default RegisterForm;