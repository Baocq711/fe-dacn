'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import { Loader2, Minus, Plus, ShoppingCart } from 'lucide-react';
import { toast } from 'sonner';
import type { ComponentProps } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useCart } from '@/features/cart/context/cart-context';
import { fetchProductBySlug } from '@/features/product/services/product.service';
import type { Product, Variant } from '@/features/product/types/product.types';

const formatPrice = (price: number) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(
    price,
  );

type ButtonProps = Omit<
  ComponentProps<typeof Button>,
  'onClick' | 'children' | 'type'
>;

interface VariantQuickAddDialogProps {
  product: Product;
  buttonProps?: ButtonProps;
  label?: string;
  showIcon?: boolean;
}

const VariantQuickAddDialog = ({
  product,
  buttonProps,
  label = 'Thêm vào giỏ',
  showIcon = true,
}: VariantQuickAddDialogProps) => {
  const { addItem } = useCart();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [variants, setVariants] = useState<Variant[]>([]);
  const [selectedVariantId, setSelectedVariantId] = useState('');
  const [quantity, setQuantity] = useState(1);

  const selectedVariant = useMemo(
    () => variants.find((variant) => variant.variantId === selectedVariantId),
    [selectedVariantId, variants],
  );

  useEffect(() => {
    if (!open) {
      setQuantity(1);
      return;
    }

    let active = true;

    const loadVariants = async () => {
      setLoading(true);
      setError(null);

      try {
        const detail = await fetchProductBySlug(product.slug);
        if (!active) return;

        const nextVariants = detail?.variants ?? [];
        setVariants(nextVariants);
        setSelectedVariantId((current) => {
          if (
            current &&
            nextVariants.some((variant) => variant.variantId === current)
          ) {
            return current;
          }

          return nextVariants[0]?.variantId ?? '';
        });

        if (nextVariants.length === 0) {
          setError('Sản phẩm này chưa có variant để chọn.');
        }
      } catch {
        if (!active) return;
        setVariants([]);
        setSelectedVariantId('');
        setError('Không thể tải danh sách variant.');
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void loadVariants();

    return () => {
      active = false;
    };
  }, [open, product.slug]);

  // const handleAddToCart = async () => {
  //   if (!selectedVariant) return;

  //   try {
  //     await addItem(
  //       product.productId,
  //       selectedVariant.variantId,
  //       quantity,
  //       product,
  //       selectedVariant,
  //     );
  //     toast.success('Đã thêm vào giỏ hàng', {
  //       position: 'bottom-left',
  //     });
  //     setOpen(false);
  //   } catch {
  //     toast.error('Không thể thêm sản phẩm vào giỏ hàng', {
  //       position: 'bottom-left',
  //     });
  //   }
  // };

  const previewImage =
    selectedVariant?.images?.[0] ??
    product.images?.[0] ??
    '/placeholder-product.png';

  return (
    <>
      <Button
        type='button'
        {...buttonProps}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen(true);
        }}
      >
        {showIcon && <ShoppingCart className='h-5 w-5' />}
        {label}
      </Button>

      <Dialog
        open={open}
        onOpenChange={setOpen}
      >
        <DialogContent
          className='max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-lg'
          onPointerDownCapture={(e) => {
            const target = e.target as HTMLElement;
            if (!target.closest('button')) {
              e.stopPropagation();
            }
          }}
          onClickCapture={(e) => {
            const target = e.target as HTMLElement;
            if (!target.closest('button')) {
              e.stopPropagation();
            }
          }}
          onPointerDownOutside={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setOpen(false);

            // Prevent the next click event from reaching underlying elements
            // (the dialog is unmounted immediately which can let the original
            // click hit the product card). Add a one-time document capture
            // listener to swallow the click.
            const swallow = (ev: MouseEvent) => {
              try {
                ev.stopPropagation();
                ev.preventDefault();
              } catch {}
            };
            document.addEventListener('click', swallow, {
              capture: true,
              once: true,
            });
          }}
        >
          <div className='flex min-h-0 flex-col gap-4'>
            <DialogHeader className='shrink-0'>
              <h2 className='text-lg font-bold'>{product.name}</h2>
              <DialogTitle>Chọn variant</DialogTitle>
              <DialogDescription>
                Chọn biến thể phù hợp trước khi thêm {product.name} vào giỏ
                hàng.
              </DialogDescription>
            </DialogHeader>

            <div className='flex min-h-0 flex-1 flex-col gap-4 pr-1'>
              <div className='relative flex h-[350px] w-[440px] shrink-0 items-center justify-center overflow-hidden rounded-lg border border-gray-200 bg-gray-50'>
                <Image
                  src={previewImage}
                  alt={product.name}
                  fill
                  className='h-full w-full object-contain'
                  unoptimized
                />
              </div>

              <div className='space-y-4'>
                {loading ? (
                  <div className='flex items-center gap-2 text-sm text-gray-500'>
                    <Loader2 className='h-4 w-4 animate-spin' />
                    Đang tải variant...
                  </div>
                ) : error ? (
                  <div className='rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-700'>
                    {error}
                  </div>
                ) : (
                  <>
                    <div>
                      <div className='text-sm font-medium text-gray-700'>
                        Variant
                      </div>
                      <Select
                        value={selectedVariantId}
                        onValueChange={setSelectedVariantId}
                      >
                        <SelectTrigger className='mt-2 w-full'>
                          <SelectValue placeholder='Chọn variant' />
                        </SelectTrigger>
                        <SelectContent>
                          {variants.map((variant) => (
                            <SelectItem
                              key={variant.variantId}
                              value={variant.variantId}
                            >
                              {variant.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className='flex items-center justify-between rounded-lg bg-gray-50'>
                      <span className='text-sm font-medium text-gray-600'>
                        Giá
                      </span>
                      <span className='font-semibold text-[#FF786CFF]'>
                        {formatPrice(
                          selectedVariant?.price ?? product.basePrice,
                        )}
                      </span>
                    </div>

                    <div className='flex flex-row items-center justify-between rounded-lg bg-gray-50'>
                      <div className='text-sm font-medium text-gray-700'>
                        Quantity
                      </div>
                      <div className='mt-2 flex items-center'>
                        <div className='flex items-center rounded-lg border border-gray-200'>
                          <Button
                            type='button'
                            className='flex h-5 w-5 items-center justify-center bg-transparent text-gray-500 transition-colors hover:bg-gray-50 disabled:opacity-40'
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              setQuantity((current) =>
                                Math.max(1, current - 1),
                              );
                            }}
                            disabled={quantity <= 1}
                          >
                            <Minus className='h-4 w-4' />
                          </Button>
                          <input
                            type='text'
                            inputMode='numeric'
                            value={quantity}
                            onChange={(e) => {
                              const val = parseInt(e.target.value, 10);
                              if (!isNaN(val) && val >= 1) {
                                setQuantity(val);
                              } else if (e.target.value === '') {
                                setQuantity(1);
                              }
                            }}
                            onBlur={(e) => {
                              if (
                                e.target.value === '' ||
                                parseInt(e.target.value, 10) < 1
                              ) {
                                setQuantity(1);
                              }
                            }}
                            className='h-5 w-8 border-x border-gray-200 bg-transparent text-center text-sm font-medium outline-none'
                          />
                          <Button
                            type='button'
                            className='flex h-5 w-5 items-center justify-center bg-transparent text-gray-500 transition-colors hover:bg-gray-50'
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              setQuantity((current) => current + 1);
                            }}
                          >
                            <Plus className='h-4 w-4' />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>

            <DialogFooter className='bg-background sticky bottom-0 z-10 shrink-0 border-t pt-4'>
              <Button
                type='button'
                variant='outline'
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setOpen(false);
                }}
              >
                Hủy
              </Button>
              <Button
                type='button'
                onClick={async (e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  if (!product || !selectedVariant) return;

                  try {
                    await addItem(
                      product.productId,
                      selectedVariant.variantId,
                      quantity,
                      product,
                      selectedVariant,
                    );

                    toast.success('Đã thêm vào giỏ hàng', {
                      position: 'bottom-left',
                    });

                    setOpen(false);
                  } catch  {
                    toast.error('Không thể thêm sản phẩm vào giỏ hàng', {
                      position: 'bottom-left',
                    });
                  }
                }}
                disabled={loading || !!error || !selectedVariant}
              >
                Thêm vào giỏ hàng
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default VariantQuickAddDialog;
