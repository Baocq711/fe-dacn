import { Loader2 } from 'lucide-react';

const Loading = () => {
  return (
    <div className='flex min-h-[60vh] items-center justify-center'>
      <Loader2 className='text-primary h-8 w-8 animate-spin' />
    </div>
  );
};

export default Loading;
