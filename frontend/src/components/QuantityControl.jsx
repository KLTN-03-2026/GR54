import React from "react";
import { toast } from "sonner";

const QuantityControl = ({ value, onChange, max = 99, min = 1 }) => {
  const handleDecrease = () => {
    if (value <= min) return;
    onChange(value - 1);
  };

  const handleIncrease = () => {
    if (value >= max) {
      toast.warning(`Chỉ còn tối đa ${max} sản phẩm`);
      return;
    }
    onChange(value + 1);
  };

  const handleInputChange = (e) => {
    let val = e.target.value;

    // Cho phép xoá tạm
    if (val === "") {
      onChange("");
      return;
    }

    val = Number(val);

    if (isNaN(val)) return;

    if (val < min) val = min;

    if (val > max) {
      toast.warning(`Chỉ còn tối đa ${max} sản phẩm`);
      val = max;
    }

    onChange(val);
  };

  return (
    <div className="flex items-center border border-gray-300 w-fit">
      <button
        onClick={handleDecrease}
        className="px-3 py-1 text-lg hover:bg-gray-100"
      >
        -
      </button>

      <input
        type="number"
        value={value}
        onChange={handleInputChange}
        className="w-12 text-center outline-none"
      />

      <button
        onClick={handleIncrease}
        className="px-3 py-1 text-lg hover:bg-gray-100"
      >
        +
      </button>
    </div>
  );
};

export default QuantityControl;
