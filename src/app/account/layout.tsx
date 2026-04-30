import Header from '@/components/common/header/Header';
import Footer from '@/components/common/footer/Footer';
import CustomerNav from '@/components/account/CustomerNav';
import { buttonVariants } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { WishlistProvider } from '@/features/account/context/wishlist-context';
import { CartProvider } from '@/features/cart/context/cart-context';
import { ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export const metadata = {
  title: 'My Account - OmniShop',
  description: 'Manage your OmniShop account, orders, and preferences.',
};

const AccountLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className='flex min-h-screen flex-col bg-gray-50'>
      <CartProvider>
        <WishlistProvider>
          <Header />
          <main className='container mx-auto flex-1 px-4 py-6'>
            <div className='md:hidden'>
              <Sheet>
                <SheetTrigger
                  className={cn(
                    buttonVariants({ variant: 'outline' }),
                    'fixed top-1/2 left-0 z-40 h-15 w-7 -translate-y-1/2 rounded-r-md border border-l-0 bg-white/20 px-0 py-0 shadow-sm hover:bg-gray-50',
                  )}
                  aria-label='Mo menu tai khoan'
                >
                  <ChevronRight className='h-4 w-4' />
                </SheetTrigger>
                <SheetContent
                  side='left'
                  className='w-[72vw] max-w-70 border-r-0 bg-transparent p-0 shadow-none'
                >
                  <SheetHeader className='sr-only'>
                    <SheetTitle>Menu tai khoan</SheetTitle>
                  </SheetHeader>
                  <div className='h-full overflow-y-auto'>
                    <CustomerNav />
                  </div>
                </SheetContent>
              </Sheet>
            </div>
            <div className='flex flex-col gap-6 md:flex-row md:items-start'>
              <aside className='hidden w-full shrink-0 md:block md:w-64'>
                <CustomerNav />
              </aside>
              <section className='min-w-0 flex-1'>{children}</section>
            </div>
          </main>
          <Footer />
        </WishlistProvider>
      </CartProvider>
    </div>
  );
};

export default AccountLayout;

