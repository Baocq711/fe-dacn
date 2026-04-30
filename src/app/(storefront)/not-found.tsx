import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { FileQuestion } from 'lucide-react';

const NotFound = () => {
  return (
    <div className='flex min-h-[60vh] flex-col items-center justify-center gap-4'>
      <FileQuestion className='text-muted-foreground h-12 w-12' />
      <h2 className='text-2xl font-semibold'>Page not found</h2>
      <p className='text-muted-foreground'>
        The page you are looking for does not exist.
      </p>
      <Button asChild>
        <Link href='/'>Go home</Link>
      </Button>
    </div>
  );
};

export default NotFound;
