import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from 'sonner';

export const metadata: Metadata = {
  title: 'OmniShop',
  description: 'Your one-stop online shopping destination',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang='en'>
      <body
        className='antialiased'
        suppressHydrationWarning
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
