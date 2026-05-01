'use client';

import { useState } from 'react';
import { ChevronRight, X } from 'lucide-react';
import SidebarAdmin from '@/features/admin/components/Sidebar';
import { Button } from '@/components/ui/button';

const AdminSidebarMobile = () => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        type='button'
        aria-label='Open admin sidebar'
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className='fixed left-0 top-1/2 z-50 -translate-y-1/2 rounded-r-md hover:bg-transparent border border-l-0 border-gray-200 bg-white/50 px-1 py-10 text-gray-700 shadow-md lg:hidden'
      >
        <ChevronRight className='h-5 w-5' />
      </Button>

      <div
        className={`fixed inset-0 z-40 bg-black/40 transition-opacity lg:hidden ${open ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
        onClick={() => setOpen(false)}
      />

      <aside
        className={`fixed left-0 top-0 z-50 h-dvh w-[18rem] transform bg-white shadow-2xl transition-transform duration-300 lg:hidden ${open ? 'translate-x-0' : '-translate-x-full'}`}
        aria-hidden={!open}
      >
        <div className='flex h-full flex-col overflow-hidden'>
          <div className='flex items-center justify-end border-b px-4 py-1'>
            <Button
              type='button'
              aria-label='Close admin sidebar'
              onClick={() => setOpen(false)}
              className=' p-1.5 text-gray-500 bg-transparent hover:bg-gray-100 hover:text-gray-700'
            >
              <X className='h-5 w-5' />
            </Button>
          </div>

          <div className='min-h-0 flex-1 overflow-y-auto p-3'>
            <SidebarAdmin />
          </div>
        </div>
      </aside>
    </>
  );
};

export default AdminSidebarMobile;
