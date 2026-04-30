'use client';

import Link from 'next/link';
import { Mail, MapPin, Phone } from 'lucide-react';
import { Facebook, Twitter } from 'lucide-react';
import { Input } from '@/components/ui/input';

const Footer = () => {
  return (
    <footer className='bg-white'>
      <div className='container mx-auto grid grid-cols-1 items-start gap-8 border-t px-4 py-10 md:grid-cols-2 lg:grid-cols-4'>
        {/* Column 1: Brand + contact */}
        <div className='flex flex-col gap-4'>
          <Link
            href='/'
            className='flex items-center gap-2'
          >
            <div className='flex h-8 w-14 items-center justify-center rounded-lg bg-linear-to-br from-orange-400 to-pink-500'>
              <span className='text-lg font-bold text-white'>Omni</span>
            </div>
            <span className='text-xl font-bold text-gray-800'>Shop</span>
          </Link>
          <div className='space-y-3'>
            <div className='flex items-center gap-2'>
              <MapPin className='size-4 shrink-0 text-gray-500' />
              <p className='text-sm text-gray-600'>
                1777 West Street, Portland, OR 97205
              </p>
            </div>
            <div className='flex items-center gap-2'>
              <Phone className='size-4 shrink-0 text-gray-500' />
              <p className='text-sm text-gray-600'>(+1) 123 456 7893</p>
            </div>
            <div className='flex items-center gap-2'>
              <Mail className='size-4 shrink-0 text-gray-500' />
              <p className='text-sm text-gray-600'>name@email.com</p>
            </div>
          </div>
        </div>

        {/* Column 2: Customer Service */}
        <div>
          <h6 className='mb-4 text-sm font-semibold tracking-wider text-gray-900 uppercase'>
            Customer Service
          </h6>
          <ul className='space-y-2.5'>
            {[
              { label: 'Help Centre', href: '/help' },
              { label: 'How To Buy', href: '/buy' },
              { label: 'Payment', href: '/payment' },
              { label: 'Shipping', href: '/shipping' },
              { label: 'Return & Refund', href: '/returns' },
            ].map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className='text-sm text-gray-500 transition-colors hover:text-gray-900'
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Column 3: About */}
        <div>
          <h6 className='mb-4 text-sm font-semibold tracking-wider text-gray-900 uppercase'>
            About
          </h6>
          <ul className='space-y-2.5'>
            {[
              { label: 'Contact Us', href: '/contact' },
              { label: 'About Us', href: '/about' },
              { label: 'Privacy Policy', href: '/privacy-policy' },
              { label: 'Seller Centre', href: '/seller-centre' },
            ].map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className='text-sm text-gray-500 transition-colors hover:text-gray-900'
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Column 4: Newsletter */}
        <div>
          <h6 className='mb-4 text-sm font-semibold tracking-wider text-gray-900 uppercase'>
            Subscribe to our newsletter
          </h6>
          <p className='mb-3 text-sm text-gray-500'>
            Get the latest updates and promotions.
          </p>
          <div className='relative flex w-full max-w-md'>
            <Mail className='pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-400' />
            <Input
              type='email'
              placeholder='Input your email'
              className='h-11 w-full rounded-l-full bg-gray-50 pl-10'
            />
            <button className='bg-primary text-primary-foreground h-11 shrink-0 rounded-r-full px-6 text-sm font-medium transition-opacity hover:opacity-90'>
              Subscribe
            </button>
          </div>
        </div>
      </div>

      <div className='container mx-auto flex flex-col gap-4 border-t border-gray-100 px-4 py-6 md:flex-row md:items-center md:justify-between'>
        <p className='text-sm text-gray-500'>
          &copy; {new Date().getFullYear()} OmniShop. All rights reserved.
        </p>
        <div className='flex items-center gap-4'>
          <Link
            href='https://facebook.com'
            target='_blank'
            rel='noopener noreferrer'
            aria-label='Facebook'
            className='text-gray-400 transition-colors hover:text-gray-600'
          >
            <Facebook className='size-5' />
          </Link>
          <Link
            href='https://twitter.com'
            target='_blank'
            rel='noopener noreferrer'
            aria-label='Twitter'
            className='text-gray-400 transition-colors hover:text-gray-600'
          >
            <Twitter className='size-5' />
          </Link>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

