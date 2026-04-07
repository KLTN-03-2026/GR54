import React, { useState, useEffect, useContext } from "react";
import axios from "axios";
import { ShopContext } from "../context/ShopContext";

const Profile = () => {
  const { backendUrl, token } = useContext(ShopContext);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
  });

  const [originalData, setOriginalData] = useState(formData);
  const [isLoading, setIsLoading] = useState(false);
  const [notification, setNotification] = useState({
    show: false,
    message: "",
    type: "",
  });

  useEffect(() => {
    if (token) loadUserData();
  }, [token]);

  useEffect(() => {
    if (notification.show) {
      const timer = setTimeout(
        () => setNotification({ show: false, message: "", type: "" }),
        3000
      );
      return () => clearTimeout(timer);
    }
  }, [notification.show]);

  const showNotification = (message, type) => {
    setNotification({ show: true, message, type });
  };

  const loadUserData = async () => {
    try {
      const res = await axios.get(`${backendUrl}/api/profile/me`, {
        headers: { token },
      });
      setFormData(res.data.user);
      setOriginalData(res.data.user);
    } catch (error) {
      console.error("Lỗi khi tải dữ liệu:", error);
      showNotification("Không thể tải thông tin người dùng", "error");
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      if (!formData.name.trim())
        return showNotification("Vui lòng nhập họ tên", "error");
      if (!formData.email.trim())
        return showNotification("Vui lòng nhập email", "error");

      // Validate số điện thoại 10 - 11 số
      if (!/^[0-9]{10,11}$/.test(formData.phone)) {
        return showNotification("Số điện thoại phải từ 10–11 chữ số!", "error");
      }

      const res = await axios.put(
        `${backendUrl}/api/profile/update`,
        formData,
        {
          headers: { token },
        }
      );

      setOriginalData(res.data.user);
      showNotification("Cập nhật thông tin thành công!", "success");
    } catch (error) {
      console.error("Lỗi khi cập nhật:", error);
      showNotification("Có lỗi xảy ra, vui lòng thử lại!", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    setFormData(originalData);
    showNotification("Đã hủy thay đổi", "info");
  };

  const hasChanges = JSON.stringify(formData) !== JSON.stringify(originalData);

  return (
    <div className="border-t pt-10">
      {notification.show && (
        <div className="fixed top-4 right-4 z-50 animate-fade-in">
          <div
            className={`px-6 py-4 rounded-lg shadow-lg ${
              notification.type === "success"
                ? "bg-green-500 text-white"
                : notification.type === "error"
                ? "bg-red-500 text-white"
                : "bg-blue-500 text-white"
            }`}
          >
            <p className="font-medium">{notification.message}</p>
          </div>
        </div>
      )}

      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <h1 className="text-3xl font-medium text-gray-800 mb-2">
          Thông tin cá nhân
        </h1>
        <p className="text-gray-500 mb-6">
          Quản lý thông tin tài khoản của bạn
        </p>

        <form onSubmit={handleSave} className="bg-white rounded-lg shadow-sm">
          <div className="p-6 space-y-6">
            {["name", "email", "phone", "address"].map((field) => (
              <div key={field}>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {field === "name"
                    ? "Họ và tên"
                    : field === "email"
                    ? "Email"
                    : field === "phone"
                    ? "Số điện thoại"
                    : "Địa chỉ"}
                  {field === "name" || field === "email" ? " *" : ""}
                </label>

                {field === "address" ? (
                  <textarea
                    name={field}
                    value={formData[field]}
                    onChange={handleChange}
                    rows="4"
                    className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-800"
                  />
                ) : field === "email" ? (
                  <input
                    type="email"
                    name={field}
                    value={formData[field]}
                    readOnly
                    className="w-full px-4 py-3 border border-gray-300 rounded-md bg-gray-100 cursor-not-allowed"
                  />
                ) : field === "phone" ? (
                  <input
                    type="text"
                    name={field}
                    value={formData[field]}
                    maxLength={11}
                    onChange={(e) => {
                      if (/^[0-9]*$/.test(e.target.value)) handleChange(e);
                    }}
                    className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-800"
                  />
                ) : (
                  <input
                    type="text"
                    name={field}
                    value={formData[field]}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-800"
                  />
                )}
              </div>
            ))}
          </div>

          <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 rounded-b-lg flex gap-4">
            <button
              type="submit"
              disabled={isLoading || !hasChanges}
              className={`px-8 py-3 rounded-md font-medium transition-all ${
                isLoading || !hasChanges
                  ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                  : "bg-black text-white hover:bg-gray-800 active:scale-95"
              }`}
            >
              {isLoading ? "Đang lưu..." : "Lưu thay đổi"}
            </button>

            <button
              type="button"
              onClick={handleCancel}
              disabled={isLoading || !hasChanges}
              className={`px-8 py-3 rounded-md font-medium transition-all ${
                isLoading || !hasChanges
                  ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                  : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 active:scale-95"
              }`}
            >
              Hủy thay đổi
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Profile;
