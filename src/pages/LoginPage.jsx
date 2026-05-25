import { Link } from "react-router-dom";
import { useState } from "react";
import LoginForm from "../components/auth/LoginForm";

const LoginPage = () => {
  const features = [
    "🌍 Hơn 1,200+ tour khắp Việt Nam",
    "⭐ Đánh giá 4.9/5 từ 50,000+ khách hàng",
    "🎯 Giá tốt nhất - Hoàn tiền 100%",
    "🛡️ Bảo hiểm du lịch miễn phí",
    "💳 Đặt cọc linh hoạt 30-50%",
    "🎁 Tích điểm đổi quà hấp dẫn",
  ];

  const testimonials = [
    {
      name: "Nguyễn Văn An",
      tour: "Hạ Long Bay 3N2Đ",
      rating: 5,
      comment: "Trải nghiệm tuyệt vời! Hướng dẫn viên nhiệt tình, dịch vụ chu đáo.",
    },
    {
      name: "Trần Thị Bình",
      tour: "Sapa 4N3Đ",
      rating: 5,
      comment: "Tour được tổ chức chuyên nghiệp, phong cảnh đẹp như mơ!",
    },
  ];

  return (
    <div className="min-h-screen flex">
      {/* Left Side - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-white">
        <div className="w-full max-w-md">
          {/* Logo */}
          <div className="flex items-center gap-3 mb-8">
            <div className="w-12 h-12 bg-gradient-to-br from-emerald-600 to-teal-600 rounded-xl flex items-center justify-center shadow-lg">
              <span className="text-white font-bold text-lg">🛫</span>
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                BookingTour
              </h1>
              <p className="text-xs text-gray-500">Khám phá Việt Nam</p>
            </div>
          </div>

          {/* Welcome Text */}
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Chào mừng trở lại!</h2>
            <p className="text-gray-600">Đăng nhập để tiếp tục hành trình khám phá</p>
          </div>

          {/* Social Login */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <button className="flex items-center justify-center gap-2 px-4 py-3 border-2 border-gray-200 rounded-xl hover:border-emerald-500 hover:bg-emerald-50 transition-all group">
              <span className="text-lg">🔵</span>
              <span className="hidden sm:inline font-medium text-gray-700 group-hover:text-emerald-600 transition-colors">Google</span>
            </button>
            <button className="flex items-center justify-center gap-2 px-4 py-3 border-2 border-gray-200 rounded-xl hover:border-emerald-500 hover:bg-emerald-50 transition-all group">
              <span className="text-lg">👤</span>
              <span className="hidden sm:inline font-medium text-gray-700 group-hover:text-emerald-600 transition-colors">Facebook</span>
            </button>
          </div>

          {/* Divider */}
          <div className="relative mb-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-white text-gray-500">hoặc đăng nhập với email</span>
            </div>
          </div>

          {/* Form */}
          <LoginForm />

          {/* Toggle to Register */}
          <div className="mt-6 text-center">
            <span className="text-gray-600">Chưa có tài khoản? </span>
            <Link to="/auth/register" className="font-semibold text-emerald-600 hover:text-emerald-700 transition-colors">
              Đăng ký ngay
            </Link>
          </div>

          {/* Trust Badges */}
          <div className="mt-8 pt-8 border-t border-gray-100">
            <div className="flex items-center justify-center gap-6 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                <span>Bảo mật SSL</span>
              </div>
              <div className="flex items-center gap-2">
                <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                <span>50,000+ người dùng</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side - Hero */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-600 relative overflow-hidden flex-col justify-center p-12">
        {/* Decorative Elements */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-1/4 w-96 h-96 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-pink-300 rounded-full blur-3xl"></div>
        </div>

        {/* Content */}
        <div className="relative">
          <div className="mb-12">
            <h2 className="text-5xl font-bold text-white mb-4 leading-tight">
              Khám phá<br />
              Việt Nam cùng<br />
              BookingTour
            </h2>
            <p className="text-xl text-emerald-100">Trải nghiệm du lịch tuyệt vời với giá tốt nhất</p>
          </div>

          {/* Features List */}
          <div className="space-y-4 mb-12">
            {features.map((feature, idx) => (
              <div key={idx} className="flex items-center gap-3 text-white bg-white/10 backdrop-blur-sm rounded-xl p-4 hover:bg-white/20 transition-all" style={{ animationDelay: `${idx * 100}ms` }}>
                <div className="text-2xl">{feature.split(" ")[0]}</div>
                <span className="text-white/90">{feature.substring(feature.indexOf(" ") + 1)}</span>
              </div>
            ))}
          </div>

          {/* Testimonials */}
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-white mb-4">Khách hàng nói về chúng tôi</h3>
            {testimonials.map((testimonial, idx) => (
              <div key={idx} className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-emerald-400 flex items-center justify-center text-white font-bold">
                    {testimonial.name.charAt(0)}
                  </div>
                  <div>
                    <div className="font-semibold text-white">{testimonial.name}</div>
                    <div className="text-sm text-emerald-200">{testimonial.tour}</div>
                  </div>
                  <div className="ml-auto flex">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <span key={i} className="text-yellow-400">⭐</span>
                    ))}
                  </div>
                </div>
                <p className="text-white/80 italic">"{testimonial.comment}"</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;