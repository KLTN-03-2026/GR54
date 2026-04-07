import React, { useContext, useEffect, useState } from "react";
import { ShopContext } from "../context/ShopContext";
import axios from "axios";
import { toast } from "sonner";

const Login = () => {
  const [currentState, setCurrentState] = useState("Đăng nhập");
  const { token, setToken, navigate, backendUrl } = useContext(ShopContext);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const onSubmitHandler = async (e) => {
    e.preventDefault();

    try {
      if (currentState === "Đăng ký") {
        const response = await axios.post(backendUrl + "/api/user/register", {
          name,
          email,
          password,
        });

        if (response.data.success) {
          setToken(response.data.token);
          localStorage.setItem("token", response.data.token);
        } else {
          toast.error(response.data.message);
        }
      } else {
        const response = await axios.post(backendUrl + "/api/user/login", {
          email,
          password,
        });

        if (response.data.success) {
          setToken(response.data.token);
          localStorage.setItem("token", response.data.token);
        } else {
          toast.error(response.data.message);
        }
      }
    } catch (error) {
      console.log(error);
      toast.error(error.message);
    }
  };

  useEffect(() => {
    if (token) {
      navigate("/");
    }
  }, [token]);

  return (
    <form
      onSubmit={onSubmitHandler}
      className="flex flex-col items-center w-[90%] sm:max-w-96 m-auto mt-14 gap-4 text-gray-800 border border-gray-200 p-6 rounded-lg shadow-md"
    >
      {/* Tiêu đề */}
      <div className="inline-flex items-center gap-2 mb-2 mt-4">
        <p className="text-3xl font-semibold">{currentState}</p>
        <hr className="border-none h-[1.5px] w-8 bg-gray-800" />
      </div>

      {/* Nếu là Đăng ký thì hiển thị Họ tên */}
      {currentState === "Đăng ký" && (
        <input
          onChange={(e) => setName(e.target.value)}
          value={name}
          type="text"
          className="w-full px-3 py-2 border border-gray-400 rounded-md focus:outline-none focus:ring-1 focus:ring-gray-600"
          placeholder="Họ và tên"
          required
        />
      )}

      {/* Email */}
      <input
        onChange={(e) => setEmail(e.target.value)}
        value={email}
        type="email"
        className="w-full px-3 py-2 border border-gray-400 rounded-md focus:outline-none focus:ring-1 focus:ring-gray-600"
        placeholder="Email"
        required
      />

      {/* Mật khẩu */}
      <input
        onChange={(e) => setPassword(e.target.value)}
        value={password}
        type="password"
        className="w-full px-3 py-2 border border-gray-400 rounded-md focus:outline-none focus:ring-1 focus:ring-gray-600"
        placeholder="Mật khẩu"
        required
      />

      {/* Quên mật khẩu (chỉ hiển thị khi đang ở Đăng nhập) */}
      {currentState === "Đăng nhập" && (
        <div className="w-full flex justify-end text-sm -mt-2">
          <p
            onClick={() => navigate("/forgot-password")}
            className="cursor-pointer text-gray-600 hover:underline"
          >
            Quên mật khẩu?
          </p>
        </div>
      )}

      {/* Nút chính */}
      <button
        type="submit"
        className="bg-black text-white px-4 py-2 w-full rounded-md hover:bg-gray-800 transition cursor-pointer"
      >
        {currentState}
      </button>

      {/* Chuyển đổi giữa Đăng nhập / Đăng ký */}
      <div className="text-sm text-gray-600 mt-3">
        {currentState === "Đăng nhập" ? (
          <p>
            Bạn chưa có tài khoản?{" "}
            <span
              className="text-black font-medium cursor-pointer hover:underline"
              onClick={() => setCurrentState("Đăng ký")}
            >
              Đăng ký ngay
            </span>
          </p>
        ) : (
          <p>
            Đã có tài khoản?{" "}
            <span
              className="text-black font-medium cursor-pointer hover:underline"
              onClick={() => setCurrentState("Đăng nhập")}
            >
              Đăng nhập
            </span>
          </p>
        )}
      </div>
    </form>
  );
};

export default Login;
