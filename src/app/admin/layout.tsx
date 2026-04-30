import HeaderAdmin from '@/components/common/header/HeaderAdmin';
import FooterAdmin from '@/components/common/footer/FooterAdmin';
import SidebarAdmin from '@/features/admin/components/Sidebar';
import AdminSidebarMobile from '@/components/common/sidebar/AdminSidebarMobile';

export const metadata = {
  title: 'Admin Panel - OmniShop',
  description: 'OmniShop administration dashboard.',
};

const AdminLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className='min-h-screen'>
      <HeaderAdmin />

      <AdminSidebarMobile />

      <div className='mx-auto flex flex-col px-4 py-6 lg:flex-row'>
        <aside className='hidden w-full p-4 lg:block lg:w-1/5 lg:p-6'>
          <SidebarAdmin />
        </aside>

        <main className='w-full flex-1 lg:w-4/5'>{children}</main>
      </div>

      <FooterAdmin />
    </div>
  );
};

export default AdminLayout;
