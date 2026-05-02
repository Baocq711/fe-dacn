import RewardManagement from '@/features/loyalty/components/RewardManagement';

export const metadata = {
  title: 'Quản Lý Điểm Thưởng | Admin',
  description: 'Cấu hình tỷ lệ điểm thưởng và lựa chọn sản phẩm',
};

export default function RewardsPage() {
  return (
    <div className='space-y-6'>
      <RewardManagement />
    </div>
  );
}
