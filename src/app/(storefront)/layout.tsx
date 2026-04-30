import Header from '@/components/common/header/Header';
import Footer from '@/components/common/footer/Footer';
import { WishlistProvider } from '@/features/account/context/wishlist-context';
import { CartProvider } from '@/features/cart/context/cart-context';

const StorefrontLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className='flex min-h-screen flex-col bg-gray-50'>
      <CartProvider>
        <WishlistProvider>
          <Header />
          <main className='flex-1'>{children}</main>
          <Footer />
        </WishlistProvider>
      </CartProvider>
    </div>
  );
};

export default StorefrontLayout;
