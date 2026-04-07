import { useSearchParams, useNavigate } from "react-router-dom";
import { useEffect, useContext } from "react";
import { ShopContext } from "../context/ShopContext";

const PaymentSuccess = () => {
  const [params] = useSearchParams();
  const resultCode = params.get("resultCode");
  const orderId = params.get("orderId");
  const navigate = useNavigate();
  const { token } = useContext(ShopContext);

  useEffect(() => {
    if (resultCode === "0" && orderId) {
      console.log("Thanh toán MoMo thành công, đơn hàng ID:", orderId);
      // Không cần gọi API nữa vì backend callback đã lưu đơn
    }
  }, [resultCode, orderId]);

  return (
    <div className="flex flex-col items-center justify-center h-screen text-center">
      {resultCode === "0" ? (
        <>
          <h1 className="text-3xl font-bold text-green-600">
            ✅ Thanh toán thành công!
          </h1>
          <p className="mt-4 text-lg">Mã đơn hàng: {orderId}</p>
          <button
            onClick={() => navigate("/orders")}
            className="mt-6 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            Xem đơn hàng
          </button>
        </>
      ) : (
        <>
          <h1 className="text-3xl font-bold text-red-600">
            ❌ Thanh toán thất bại
          </h1>
          <p className="mt-4">Vui lòng thử lại sau.</p>
          <button
            onClick={() => navigate("/cart")}
            className="mt-6 bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700"
          >
            Quay lại giỏ hàng
          </button>
        </>
      )}
    </div>
  );
};

export default PaymentSuccess;
