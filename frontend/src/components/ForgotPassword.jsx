import React, { useContext, useState } from "react";
import { ShopContext } from "../context/ShopContext";
import axios from "axios";
import { toast } from "sonner";
import { Eye, EyeOff } from "lucide-react";

const ForgotPassword = () => {
  const { backendUrl, navigate } = useContext(ShopContext);

  const [step, setStep] = useState(1); // 1: Email, 2: OTP, 3: New Password
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Bước 1: Gửi OTP
  const handleSendOTP = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await axios.post(backendUrl + "/api/user/send-otp", {
        email,
      });

      if (response.data.success) {
        toast.success(response.data.message);
        setStep(2);
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.log(error);
      toast.error("Có lỗi xảy ra, vui lòng thử lại");
    } finally {
      setIsLoading(false);
    }
  };

  // Bước 2: Xác thực OTP
  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await axios.post(backendUrl + "/api/user/verify-otp", {
        email,
        otp,
      });

      if (response.data.success) {
        toast.success(response.data.message);
        setStep(3);
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.log(error);
      toast.error("Có lỗi xảy ra, vui lòng thử lại");
    } finally {
      setIsLoading(false);
    }
  };

  // Bước 3: Đặt lại mật khẩu
  const handleResetPassword = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      if (newPassword.length < 6) {
        toast.error("Mật khẩu phải có ít nhất 6 ký tự");
        setIsLoading(false);
        return;
      }

      const response = await axios.post(
        backendUrl + "/api/user/reset-password",
        {
          email,
          newPassword,
        }
      );

      if (response.data.success) {
        toast.success(response.data.message);
        setTimeout(() => {
          navigate("/login");
        }, 1500);
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.log(error);
      toast.error("Có lỗi xảy ra, vui lòng thử lại");
    } finally {
      setIsLoading(false);
    }
  };

  // Gửi lại OTP
  const handleResendOTP = async () => {
    setIsLoading(true);
    try {
      const response = await axios.post(backendUrl + "/api/user/send-otp", {
        email,
      });

      if (response.data.success) {
        toast.success("Đã gửi lại mã OTP");
        setOtp("");
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.log(error);
      toast.error("Có lỗi xảy ra");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center w-[90%] sm:max-w-96 m-auto mt-14 gap-4 text-gray-800">
      <div className="border border-gray-200 p-6 rounded-lg shadow-md w-full">
        {/* Header */}
        <div className="inline-flex items-center gap-2 mb-6 mt-4">
          <p className="text-3xl font-semibold">Quên mật khẩu</p>
          <hr className="border-none h-[1.5px] w-8 bg-gray-800" />
        </div>

        {/* Progress Indicator */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex flex-col items-center flex-1">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center ${
                step >= 1 ? "bg-black text-white" : "bg-gray-200 text-gray-500"
              }`}
            >
              1
            </div>
            <p className="text-xs mt-2 text-gray-600">Email</p>
          </div>
          <div
            className={`flex-1 h-1 ${step >= 2 ? "bg-black" : "bg-gray-200"}`}
          ></div>
          <div className="flex flex-col items-center flex-1">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center ${
                step >= 2 ? "bg-black text-white" : "bg-gray-200 text-gray-500"
              }`}
            >
              2
            </div>
            <p className="text-xs mt-2 text-gray-600">OTP</p>
          </div>
          <div
            className={`flex-1 h-1 ${step >= 3 ? "bg-black" : "bg-gray-200"}`}
          ></div>
          <div className="flex flex-col items-center flex-1">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center ${
                step >= 3 ? "bg-black text-white" : "bg-gray-200 text-gray-500"
              }`}
            >
              3
            </div>
            <p className="text-xs mt-2 text-gray-600">Mật khẩu</p>
          </div>
        </div>

        {/* Step 1: Nhập Email */}
        {step === 1 && (
          <form onSubmit={handleSendOTP}>
            <p className="text-gray-600 mb-4">
              Nhập email của bạn để nhận mã OTP
            </p>
            <input
              onChange={(e) => setEmail(e.target.value)}
              value={email}
              type="email"
              className="w-full px-3 py-2 border border-gray-400 rounded-md focus:outline-none focus:ring-1 focus:ring-gray-600 mb-4"
              placeholder="Email đã đăng ký"
              required
            />
            <button
              type="submit"
              disabled={isLoading}
              className="bg-black text-white px-4 py-2 w-full rounded-md hover:bg-gray-800 transition cursor-pointer disabled:bg-gray-400"
            >
              {isLoading ? "Đang gửi..." : "Gửi mã OTP"}
            </button>
          </form>
        )}

        {/* Step 2: Nhập OTP */}
        {step === 2 && (
          <form onSubmit={handleVerifyOTP}>
            <p className="text-gray-600 mb-2">Mã OTP đã được gửi đến email</p>
            <p className="text-black font-medium mb-4">{email}</p>
            <input
              onChange={(e) => setOtp(e.target.value)}
              value={otp}
              type="text"
              maxLength="6"
              className="w-full px-3 py-2 border border-gray-400 rounded-md focus:outline-none focus:ring-1 focus:ring-gray-600 mb-2 text-center text-2xl tracking-widest"
              placeholder="000000"
              required
            />
            <div className="flex justify-end mb-4">
              <button
                type="button"
                onClick={handleResendOTP}
                disabled={isLoading}
                className="text-sm text-gray-600 hover:text-black hover:underline disabled:text-gray-400"
              >
                Gửi lại mã OTP
              </button>
            </div>
            <button
              type="submit"
              disabled={isLoading}
              className="bg-black text-white px-4 py-2 w-full rounded-md hover:bg-gray-800 transition cursor-pointer disabled:bg-gray-400"
            >
              {isLoading ? "Đang xác thực..." : "Xác thực OTP"}
            </button>
            <button
              type="button"
              onClick={() => {
                setStep(1);
                setOtp("");
              }}
              className="mt-2 text-gray-600 w-full text-sm hover:underline"
            >
              Thay đổi email
            </button>
          </form>
        )}

        {/* Step 3: Đặt mật khẩu mới */}
        {step === 3 && (
          <form onSubmit={handleResetPassword}>
            <p className="text-gray-600 mb-4">Nhập mật khẩu mới của bạn</p>
            <div className="relative mb-4">
              <input
                onChange={(e) => setNewPassword(e.target.value)}
                value={newPassword}
                type={showPassword ? "text" : "password"}
                className="w-full px-3 py-2 pr-10 border border-gray-400 rounded-md focus:outline-none focus:ring-1 focus:ring-gray-600"
                placeholder="Mật khẩu mới (tối thiểu 6 ký tự)"
                required
                minLength="6"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
              >
                {showPassword ? (
                  <EyeOff className="w-5 h-5" />
                ) : (
                  <Eye className="w-5 h-5" />
                )}
              </button>
            </div>
            <button
              type="submit"
              disabled={isLoading}
              className="bg-black text-white px-4 py-2 w-full rounded-md hover:bg-gray-800 transition cursor-pointer disabled:bg-gray-400"
            >
              {isLoading ? "Đang lưu..." : "Đặt lại mật khẩu"}
            </button>
          </form>
        )}

        {/* Back to Login */}
        <div className="text-sm text-gray-600 mt-6 text-center">
          <span
            className="text-black font-medium cursor-pointer hover:underline"
            onClick={() => navigate("/login")}
          >
            Quay lại đăng nhập
          </span>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
