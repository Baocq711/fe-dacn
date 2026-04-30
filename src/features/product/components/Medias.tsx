'use client';
import * as React from 'react';
import { Plus, Upload, X } from 'lucide-react';
import { Input } from '@/components/ui/input';


import Image from 'next/image';



const MediasManagement = () => {

    const [thumbnail, setThumbnail] = React.useState<string | null>(null);
  const [gallery, setGallery] = React.useState<string[]>([]);
  const thumbnailInputRef = React.useRef<HTMLInputElement>(null);
  const galleryInputRef = React.useRef<HTMLInputElement>(null);

  // Revoke object URLs when thumbnail changes to avoid leaks
  React.useEffect(() => {
    return () => {
      if (thumbnail?.startsWith('blob:')) {
        URL.revokeObjectURL(thumbnail);
      }
    };
  }, [thumbnail]);

  const handleThumbnailChange = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    setThumbnail((prev) => {
      if (prev?.startsWith('blob:')) URL.revokeObjectURL(prev);
      return objectUrl;
    });
  };

  const handleRemoveThumbnail = () => {
    if (thumbnail?.startsWith('blob:')) {
      URL.revokeObjectURL(thumbnail);
    }
    setThumbnail(null);
    if (thumbnailInputRef.current) {
      thumbnailInputRef.current.value = '';
    }
  };

  const handleGalleryChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;

    setGallery((prev) => {
      const next: string[] = [...prev];
      for (const file of files) {
        if (next.length >= 10) break;
        next.push(URL.createObjectURL(file));
      }
      return next;
    });

    if (galleryInputRef.current) {
      galleryInputRef.current.value = '';
    }
  };

  const handleUpload = () => {
    thumbnailInputRef.current?.click();
  };

  const handleRemoveGalleryImage = (index: number) => {
    setGallery((prev) => {
      const next = [...prev];
      const [removed] = next.splice(index, 1);
      if (removed?.startsWith('blob:')) URL.revokeObjectURL(removed);
      return next;
    });
  };



    return (
        <form>
            <div className='flex flex-col gap-4'>
                {/*First row - Media Thumbnail */}
                <div className='flex flex-col gap-2'>
                    <label className='text-sm font-medium'>Thumbnail</label>
            
                    <div className='group relative h-55 w-100 overflow-hidden rounded-lg border border-gray-200 bg-gray-50'>
                        {thumbnail ? (
                                <Image
                                    src={thumbnail}
                                    alt='Thumbnail preview'
                                    fill
                                    className='object-cover'
                                    unoptimized
                                />
                            ) : (
                                <button
                                    type='button'
                                    onClick={handleUpload}
                                    className='flex h-full w-full flex-col items-center justify-center gap-2 text-gray-400 transition hover:text-gray-600'
                                >
                                    <Upload className='h-8 w-8' />
                                    <span className='text-sm font-medium'>
                                        Upload Thumbnail
                                    </span>
                                </button>
                              )}
            
                            <div className='absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 bg-gray-500/60 px-4 py-3 opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100'>
                                <button
                                    type='button'
                                    onClick={handleRemoveThumbnail}
                                    className='rounded border border-white px-4 py-2 text-sm font-medium text-white transition hover:bg-white/10'
                                >
                                    Remove
                                </button>
                                <button
                                    type='button'
                                    onClick={() => thumbnailInputRef.current?.click()}
                                    className='rounded border border-white px-4 py-2 text-sm font-medium text-white transition hover:bg-white/10'
                                >
                                    Change Image
                                </button>
                            </div>
                        </div>
            
                        <Input
                                ref={thumbnailInputRef}
                                type='file'
                                accept='image/*'
                                className='hidden'
                                onChange={handleThumbnailChange}
                        />
                    </div>
                          {/*Second row - Media Gallery */}
                    <div className='mt-6 flex flex-col gap-4'>
                        <div className='flex items-center justify-between'>
                            <div className='flex items-center gap-2'>
                                <label className='text-sm font-medium'>Album</label>
                                <span className='text-xs text-gray-500'>
                                    {gallery.length} / 10 images
                                </span>
                            </div>
                        </div>
            
                            {/* Gallery Grid */}
                        <div className='overflow-x-auto overflow-y-hidden'>
                            <div className='flex gap-3 pb-2'>
                                {gallery.map((image, index) => (
                                    <div
                                        key={index}
                                        className='group relative aspect-square h-24 w-24 flex-shrink-0 overflow-hidden rounded-lg border border-gray-200 bg-gray-50'
                                    >
                                    <Image
                                        src={image}
                                        alt={`Gallery item ${index + 1}`}
                                        fill
                                        className='object-cover'
                                        unoptimized
                                    />
                                        <div className='absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition-opacity group-hover:opacity-100'>
                                            <div className='text-center'>
                                                <div className='text-xs font-medium text-white'>
                                                {index + 1}/{gallery.length}
                                                </div>
                                                <button
                                                type='button'
                                                onClick={() => handleRemoveGalleryImage(index)}
                                                className='mt-1 rounded p-1 hover:bg-white/20'
                                                >
                                                    <X className='h-4 w-4 text-white' />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
            
                                {gallery.length < 10 && (
                                    <button
                                        type='button'
                                        onClick={() => galleryInputRef.current?.click()}
                                        className='flex aspect-square h-24 w-24 flex-shrink-0 items-center justify-center rounded-lg border-2 border-dashed border-gray-300 transition hover:border-gray-400 hover:bg-gray-50'
                                    >
                                        <Plus className='h-6 w-6 text-gray-400' />
                                    </button>
                                )}
                            </div>
                        </div>
            
                        <Input
                            ref={galleryInputRef}
                            type='file'
                            accept='image/*'
                            multiple
                            className='hidden'
                            onChange={handleGalleryChange}
                        />
                </div>
            </div>
        </form>
    );
};

export default MediasManagement;