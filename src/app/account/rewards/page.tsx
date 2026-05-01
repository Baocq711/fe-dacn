import RewardsCustomer from '@/components/account/RewardsCustomer';
import { getRequiredSessionUser } from '@/lib/auth/session-user';

export default async function RewardsPage() {
  const user = await getRequiredSessionUser();

  return (
    <div className='ml-4 h-full min-w-0 rounded-lg bg-white p-6 shadow-md'>
      <RewardsCustomer userId={user.id} />
    </div>
  );
}

