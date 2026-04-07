import React from "react";
import Title from "../components/Title";
import { assets } from "../assets/assets";
import NewsletterBox from "../components/NewsletterBox";

const About = () => {
  return (
    <div>
      <div className="text-2xl text-center pt-8 border-t">
        <Title text1={"Về chúng tôi"} />
      </div>

      <div className="my-10 flex flex-col md:flex-row gap-16">
        <img
          src={assets.about_img}
          className="w-full md:max-w-[450px]"
          alt=""
        />
        <div className="flex flex-col justify-center gap-6 md:w-2/4 text-gray-600">
          <p>
            Central Fashion, chúng tôi tin rằng thời trang không chỉ là quần áo
            - mà còn là cách bạn thể hiện cá tính và phong cách sống của riêng
            mình. Mỗi sản phẩm đều được chọn lọc kỹ lưỡng, hướng đến sự thoải
            mái, tinh tế và bắt kịp xu hướng mới nhất.
          </p>
          <p>
            Với mục tiêu mang đến trải nghiệm mua sắm trực tuyến dễ dàng và đáng
            tin cậy, chúng tôi luôn nỗ lực cải thiện chất lượng sản phẩm, dịch
            vụ và hỗ trợ khách hàng 24/7. Hãy để Central Fashion đồng hành cùng
            bạn trên hành trình tạo nên phong cách riêng.
          </p>
          <b className="text-gray-800">Sứ mệnh của chúng tôi</b>
          <p>
            Sứ mệnh của Central Fashion là mang đến cho khách hàng những sản
            phẩm thời trang chất lượng, phù hợp với mọi phong cách và cá tính.
            Chúng tôi tin rằng mỗi bộ trang phục đều có thể truyền tải sự tự
            tin, năng lượng và dấu ấn riêng của người mặc.
          </p>
        </div>
      </div>

      <div className="text-xl py-4">
        <Title text1={"Tại sao lại chọn chúng tôi?"} />
      </div>

      <div className="flex flex-col md:flex-row text-sm mb-20">
        <div className="border border-gray-200 px-10 md:px-16 py-8 sm:py-20 flex flex-col gap-5">
          <b>Chất lượng hàng đầu</b>
          <p className="text-gray-600">
            Mỗi sản phẩm của Central Fashion đều được chọn lọc kỹ lưỡng, đảm bảo
            chất liệu bền đẹp, form dáng chuẩn và cảm giác thoải mái tối đa khi
            mặc.
          </p>
        </div>
        <div className="border border-gray-200 px-10 md:px-16 py-8 sm:py-20 flex flex-col gap-5">
          <b>Phong cách đa dạng</b>
          <p className="text-gray-600">
            Từ phong cách năng động, trẻ trung đến thanh lịch và hiện đại -
            chúng tôi mang đến nhiều lựa chọn giúp bạn dễ dàng thể hiện cá tính
            riêng.
          </p>
        </div>
        <div className="border border-gray-200 px-10 md:px-16 py-8 sm:py-20 flex flex-col gap-5">
          <b>Dịch vụ tận tâm</b>
          <p className="text-gray-600">
            Đội ngũ Central Fashion luôn sẵn sàng hỗ trợ 24/7, đảm bảo mang đến
            trải nghiệm mua sắm thuận tiện, nhanh chóng và đáng tin cậy nhất.
          </p>
        </div>
      </div>

      <NewsletterBox />
    </div>
  );
};

export default About;
