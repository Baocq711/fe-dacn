import * as React from 'react';
import RichTextEditor from '@/components/ui/rich-text-editor';

const description = `
✨ SẢN PHẨM MỚI ĐÃ CÓ MẶT! ✨

👕 Áo Thun Basic Premium Cotton
- Chất liệu: 100% cotton mềm mại, thoáng mát
- Form unisex trẻ trung, dễ phối đồ
- Màu sắc: Đen / Trắng / Xám
- Size: S, M, L, XL
- Phù hợp đi học, đi làm, đi chơi

💰 Giá ưu đãi: 199.000đ
🎁 Giảm thêm 10% cho đơn đầu tiên
🚚 Hỗ trợ giao hàng toàn quốc

📌 Số lượng có hạn – inbox ngay để được tư vấn size phù hợp!

#AoThun #Fashion #NewArrival #Sale
`;

const DescriptionProduct = () => {
  return (
    <form className='flex h-auto'>
      <RichTextEditor
        className='h-full w-full whitespace-pre-line'
        value={description}
      />
    </form>
  );
};

export default DescriptionProduct;
