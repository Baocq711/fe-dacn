import HeroBanner from '@/components/home/HeroBanner';
import CategoryCards from '@/components/home/CategoryCards';
import ExploreProducts from '@/components/home/ExploreProducts';

export const metadata = {
  title: 'OmniShop - Your One-Stop Online Shopping Destination',
  description:
    'Discover the best products at amazing prices. Shop electronics, fashion, beauty, and more at OmniShop.',
};

export default function Home() {
  return (
    <main>
      <HeroBanner />
      <CategoryCards />
      <ExploreProducts />
    </main>
  );
}
