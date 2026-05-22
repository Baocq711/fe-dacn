'use client';

import Image from 'next/image';
import React from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { PhoneInput } from '@/components/ui/phone-input';
import type { Value } from 'react-phone-number-input';
import { useRouter } from 'next/navigation';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { toast } from 'sonner';

import { useCart } from '@/features/cart/context/cart-context';
import type { CartUIItem } from '@/features/cart/types/cart.types';
import type {
  Address,
  Province,
  District,
  Ward,
} from '@/features/account/types/address.types';
import {
  fetchProvinces,
  fetchDistricts,
  fetchWards,
  fetchAddresses,
} from '@/features/account/services/location.service';
import { createOrder } from '@/features/order/services/order.service';
import ConfirmOrderModal from '@/components/order/ConfirmOrderModal';
import { getMyProfile } from '@/features/user/services/user.service';
import { getPointsBalance } from '@/features/loyalty/services/loyalty.service';
import { fetchActivePromotions } from '@/features/product/services/promotion.service';
import type { Promotion } from '@/features/product/types/promotion.types';

type PaymentMethod =
  | 'cod'
  | 'bank_transfer'
  | 'credit_card'
  | 'e_wallet'
  | 'vnpay';

// ─── Item row ───
const CheckoutItemRow = ({ item }: { item: CartUIItem }) => {
  const image = item.variant.images[0] || item.product.images[0] || '';
  return (
    <div className='mb-4 flex items-center'>
      <Image
        src={image}
        alt={item.product.name}
        width={64}
        height={64}
        className='h-16 w-16 rounded-md object-cover'
        unoptimized
      />
      <div className='ml-4 flex-1'>
        <h3 className='text-sm font-medium text-gray-700'>
          {item.product.name}
        </h3>
        {item.variant.name && (
          <p className='text-xs text-gray-400'>{item.variant.name}</p>
        )}
        <p className='text-sm text-gray-500'>SL: {item.quantity}</p>
      </div>
      <p className='text-sm font-medium text-gray-900'>
        {(item.variant.price * item.quantity).toLocaleString('vi-VN')}₫
      </p>
    </div>
  );
};

const PAYMENT_METHODS: { value: PaymentMethod; label: string }[] = [
  // { value: 'cod', label: 'Thanh toán khi nhận hàng (COD)' },
  // { value: 'bank_transfer', label: 'Chuyển khoản ngân hàng' },
  // { value: 'credit_card', label: 'Thẻ tín dụng / Ghi nợ' },
  // { value: 'e_wallet', label: 'Ví điện tử' },
  { value: 'vnpay', label: 'VNPay' },
];

const CheckoutPage = () => {
  const router = useRouter();
  const {
    items: cartItems,
    cartId,
    loading: cartLoading,
    clearAllItems,
    selectedKeys,
  } = useCart();

  // ─── Saved addresses ───
  const [savedAddresses, setSavedAddresses] = React.useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = React.useState('');

  // ─── Address form state ───
  const [name, setName] = React.useState('');
  const [phone, setPhone] = React.useState<Value | undefined>(undefined);
  const [provinceCode, setProvinceCode] = React.useState('');
  const [districtCode, setDistrictCode] = React.useState('');
  const [wardCode, setWardCode] = React.useState('');
  const [detail, setDetail] = React.useState('');
  const [note, setNote] = React.useState('');
  const [paymentMethod, setPaymentMethod] =
    React.useState<PaymentMethod>('cod');
  const [agreedTerms, setAgreedTerms] = React.useState(false);

  // ─── Voucher & Points ───
  const [voucherCode, setVoucherCode] = React.useState('');
  const [usePointReward, setUsePointReward] = React.useState(false);
  const [usedPoint, setUsedPoint] = React.useState(0);
  const [userPoints, setUserPoints] = React.useState(0);
  const [availableVouchers, setAvailableVouchers] = React.useState<Promotion[]>(
    [],
  );
  const [vouchersLoading, setVouchersLoading] = React.useState(true);
  const [voucherDialogOpen, setVoucherDialogOpen] = React.useState(false);

  const applyVoucher = (code: string) => {
    setVoucherCode(code);
    setVoucherDialogOpen(false);
  };

  // ─── Location data ───
  const [provinces, setProvinces] = React.useState<Province[]>([]);
  const [districts, setDistricts] = React.useState<District[]>([]);
  const [wards, setWards] = React.useState<Ward[]>([]);

  // ─── Loading states ───
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  // ─── Fetch saved addresses + provinces on mount ───
  React.useEffect(() => {
    fetchAddresses().then(setSavedAddresses);
    fetchProvinces().then(setProvinces);
  }, []);

  // ─── Fetch loyalty points + active promotions on mount ───
  React.useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const profile = await getMyProfile();
        if (cancelled || !profile?.userId) return;
        const balance = await getPointsBalance(profile.userId);
        if (!cancelled) setUserPoints(balance.points ?? 0);
      } catch {
        // Fail silent: keep userPoints = 0.
      }
    })();
    (async () => {
      try {
        const promotions = await fetchActivePromotions();
        if (!cancelled) setAvailableVouchers(promotions);
      } catch {
        if (!cancelled) setAvailableVouchers([]);
      } finally {
        if (!cancelled) setVouchersLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // ─── Cascade: fetch districts when province changes ───
  React.useEffect(() => {
    if (!provinceCode) {
      setDistricts([]);
      setDistrictCode('');
      return;
    }
    setDistrictCode('');
    setWardCode('');
    fetchDistricts(provinceCode).then(setDistricts);
  }, [provinceCode]);

  // ─── Cascade: fetch wards when district changes ───
  React.useEffect(() => {
    if (!districtCode) {
      setWards([]);
      setWardCode('');
      return;
    }
    setWardCode('');
    fetchWards(districtCode).then(setWards);
  }, [districtCode]);

  // ─── Fill form from saved address ───
  const handleSelectAddress = (addressId: string) => {
    setSelectedAddressId(addressId);
    if (!addressId) return;
    const addr = savedAddresses.find((a) => a.addressId === addressId);
    if (!addr) return;
    setName(addr.name);
    setPhone(addr.phone as Value);
    setDetail(addr.detail);
    // Set province first, then district/ward will cascade
    setProvinceCode(addr.provinceCode);
    // We need to wait for districts to load before setting districtCode
    fetchDistricts(addr.provinceCode).then((d) => {
      setDistricts(d);
      setDistrictCode(addr.districtCode);
      fetchWards(addr.districtCode).then((w) => {
        setWards(w);
        setWardCode(addr.wardCode);
      });
    });
  };

  // ─── Shipping fee ───
  const shippingFee = districtCode && wardCode ? 30000 : 0;

  const keyFor = (item: CartUIItem) =>
    `${item.product.productId}-${item.variant.variantId}`;

  const checkoutItems = React.useMemo(() => {
    if (!selectedKeys || selectedKeys.length === 0) return cartItems;
    const selectedSet = new Set(selectedKeys);
    return cartItems.filter((i) => selectedSet.has(keyFor(i)));
  }, [cartItems, selectedKeys]);

  // ─── Subtotal ───
  const displayedSubtotal = checkoutItems.reduce(
    (sum, i) => sum + i.variant.price * i.quantity,
    0,
  );

  // ─── Order success dialog ───
  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const [createdOrderId, setCreatedOrderId] = React.useState('');
  const [redirectCountdown, setRedirectCountdown] = React.useState(60);
  const redirectTimer = React.useRef<number | null>(null);
  const closeActionRef = React.useRef<
    'view-order' | 'continue-shopping' | 'auto-redirect' | null
  >(null);
  const NEW_ADDRESS_VALUE = '__new__';

  const handleSuccessDialogOpenChange = (open: boolean) => {
    setConfirmOpen(open);

    if (open) return;

    // Manual close (X / click outside / ESC) should still go to order details.
    if (!closeActionRef.current && createdOrderId) {
      if (redirectTimer.current) clearTimeout(redirectTimer.current);
      clearAllItems().catch((err) =>
        console.error('Error clearing cart on manual dialog close:', err),
      );
      router.push(`/account/orders/${createdOrderId}`);
    }

    closeActionRef.current = null;
  };

  const canPlaceOrder =
    name.trim() &&
    phone &&
    provinceCode &&
    districtCode &&
    wardCode &&
    detail.trim() &&
    agreedTerms &&
    checkoutItems.length > 0 &&
    !isSubmitting;

  const selectedPaymentMethodLabel =
    PAYMENT_METHODS.find((pm) => pm.value === paymentMethod)?.label ||
    paymentMethod;

  const handlePlaceOrder = async () => {
    if (!canPlaceOrder || !cartId) return;

    setIsSubmitting(true);
    try {
      const response = await createOrder({
        cartId,
        orderItems: checkoutItems.map((i) => ({
          variantId: i.variant.variantId,
          quantity: i.quantity,
        })),
        shipmentAddress: {
          name: name.trim(),
          phone: phone as string,
          provinceCode,
          districtCode,
          wardCode,
          detail: detail.trim(),
        },
        paymentMethod,
        voucherCode: voucherCode.trim() || undefined,
        usedPoint: usedPoint > 0 ? usedPoint : undefined,
        note: note.trim() || undefined,
      });

      // API returns: { order: { orderId }, orderItems, payment, shipment }
      const orderId = response?.order?.orderId;

      if (orderId) {
        setCreatedOrderId(orderId);
        setRedirectCountdown(60);
        setConfirmOpen(true);
      } else {
        console.error('No orderId found in response:', response);
        console.error('Full response JSON:', JSON.stringify(response, null, 2));
        toast.error('Đặt hàng thất bại. Vui lòng thử lại.');
      }
    } catch (error) {
      console.error('Order creation error:', error);
      toast.error('Đặt hàng thất bại. Vui lòng thử lại.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // ─── Auto-redirect after 1 minute ───
  React.useEffect(() => {
    if (!confirmOpen || !createdOrderId) return;

    // Set countdown timer
    const countdownInterval = window.setInterval(() => {
      setRedirectCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(countdownInterval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    // Set redirect timer for 60 seconds
    if (redirectTimer.current) clearTimeout(redirectTimer.current);
    redirectTimer.current = window.setTimeout(() => {
      closeActionRef.current = 'auto-redirect';
      setConfirmOpen(false);
      clearAllItems().catch((err) =>
        console.error('Error clearing cart during auto-redirect:', err),
      );
      router.push(`/account/orders/${createdOrderId}`);
    }, 60000);

    // Cleanup when dialog closes
    return () => {
      if (redirectTimer.current) clearTimeout(redirectTimer.current);
      clearInterval(countdownInterval);
    };
  }, [clearAllItems, confirmOpen, createdOrderId, router]);

  if (cartLoading) {
    return (
      <main className='container mx-auto px-4 py-8'>
        <div className='py-20 text-center'>
          <p className='text-gray-600'>Đang tải giỏ hàng...</p>
        </div>
      </main>
    );
  }

  if (cartItems.length === 0) {
    return (
      <main className='container mx-auto px-4 py-8'>
        <div className='py-20 text-center'>
          <p className='text-gray-600'>Không có sản phẩm để thanh toán.</p>
          <Button
            className='mt-4'
            onClick={() => router.push('/products')}
          >
            Tiếp tục mua sắm
          </Button>
        </div>
      </main>
    );
  }

  if (checkoutItems.length === 0) {
    return (
      <main className='container mx-auto px-4 py-8'>
        <div className='py-20 text-center'>
          <p className='text-gray-600'>Bạn chưa chọn sản phẩm để thanh toán.</p>
          <Button
            className='mt-4'
            onClick={() => router.push('/products')}
          >
            Tiếp tục mua sắm
          </Button>
        </div>
      </main>
    );
  }

  return (
    <>
      <main className='container mx-auto px-4 py-8'>
        <h1 className='mb-6 text-2xl font-bold'>Thanh toán</h1>
        <div className='grid grid-cols-1 gap-6 lg:grid-cols-4'>
          <div className='order-2 lg:order-1 lg:col-span-3'>
            {/* Shipping Address */}
            <div className='mb-6 rounded-lg bg-white p-4 shadow'>
              <h2 className='mb-4 text-lg font-semibold'>Địa chỉ giao hàng</h2>

              {/* Saved addresses selector */}
              {savedAddresses.length > 0 && (
                <div className='mb-4 space-y-1'>
                  <Label className='text-sm font-medium text-gray-500'>
                    Chọn địa chỉ đã lưu
                  </Label>
                  <Select
                    value={selectedAddressId}
                    onValueChange={(value) =>
                      handleSelectAddress(
                        value === NEW_ADDRESS_VALUE ? '' : value,
                      )
                    }
                  >
                    <SelectTrigger className='focus:ring-primary w-full rounded-md border border-gray-300 px-3 py-2 focus:ring-2'>
                      <SelectValue placeholder='-- Nhập địa chỉ mới --' />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={NEW_ADDRESS_VALUE}>
                        -- Nhập địa chỉ mới --
                      </SelectItem>
                      {savedAddresses.map((addr) => (
                        <SelectItem
                          key={addr.addressId}
                          value={addr.addressId}
                        >
                          {addr.label || addr.name} — {addr.detail}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className='grid grid-cols-2 gap-4'>
                <div className='space-y-1'>
                  <Label className='text-sm font-medium text-gray-500'>
                    <span className='text-red-500'>*</span> Họ tên
                  </Label>
                  <Input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder='Nguyễn Văn A'
                  />
                </div>
                <div className='space-y-1'>
                  <Label className='text-sm font-medium text-gray-500'>
                    <span className='text-red-500'>*</span> Số điện thoại
                  </Label>
                  <PhoneInput
                    value={phone}
                    onChange={setPhone}
                    defaultCountry='VN'
                    listClassName='h-[300px] overflow-y-auto'
                  />
                </div>
              </div>

              {/* Province / District / Ward cascade */}
              <div className='mt-4 grid grid-cols-3 gap-4'>
                <div className='space-y-1'>
                  <Label className='text-sm font-medium text-gray-500'>
                    <span className='text-red-500'>*</span> Tỉnh / Thành phố
                  </Label>
                  <Select
                    value={provinceCode}
                    onValueChange={setProvinceCode}
                  >
                    <SelectTrigger className='focus:ring-primary w-full rounded-md border border-gray-300 px-3 py-2 focus:ring-2'>
                      <SelectValue placeholder='Chọn tỉnh / thành' />
                    </SelectTrigger>
                    <SelectContent>
                      {provinces.map((p) => (
                        <SelectItem
                          key={p.code}
                          value={p.code}
                        >
                          {p.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className='space-y-1'>
                  <Label className='text-sm font-medium text-gray-500'>
                    <span className='text-red-500'>*</span> Quận / Huyện
                  </Label>
                  <Select
                    value={districtCode}
                    onValueChange={setDistrictCode}
                    disabled={!provinceCode}
                  >
                    <SelectTrigger className='focus:ring-primary w-full rounded-md border border-gray-300 px-3 py-2 focus:ring-2'>
                      <SelectValue placeholder='Chọn quận / huyện' />
                    </SelectTrigger>
                    <SelectContent>
                      {districts.map((d) => (
                        <SelectItem
                          key={d.code}
                          value={d.code}
                        >
                          {d.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className='space-y-1'>
                  <Label className='text-sm font-medium text-gray-500'>
                    <span className='text-red-500'>*</span> Phường / Xã
                  </Label>
                  <Select
                    value={wardCode}
                    onValueChange={setWardCode}
                    disabled={!districtCode}
                  >
                    <SelectTrigger className='focus:ring-primary w-full rounded-md border border-gray-300 px-3 py-2 focus:ring-2'>
                      <SelectValue placeholder='Chọn phường / xã' />
                    </SelectTrigger>
                    <SelectContent>
                      {wards.map((w) => (
                        <SelectItem
                          key={w.code}
                          value={w.code}
                        >
                          {w.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className='mt-4 space-y-1'>
                <Label className='text-sm font-medium text-gray-500'>
                  <span className='text-red-500'>*</span> Địa chỉ chi tiết
                </Label>
                <Input
                  value={detail}
                  onChange={(e) => setDetail(e.target.value)}
                  placeholder='Số nhà, tên đường, tòa nhà...'
                />
              </div>

              <div className='mt-4 space-y-1'>
                <Label className='text-sm font-medium text-gray-500'>
                  Ghi chú đơn hàng
                </Label>
                <textarea
                  className='focus:ring-primary w-full rounded-md border border-gray-300 px-3 py-2 focus:ring-2'
                  rows={3}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder='Giao giờ hành chính, gọi trước khi giao...'
                />
              </div>
            </div>

            {/* Voucher & Points */}
            <div className='mb-6 rounded-lg bg-white p-4 shadow'>
              <h2 className='mb-4 text-lg font-semibold'>Mã giảm giá & Điểm</h2>
              <div className='space-y-4'>
                <div className='space-y-1'>
                  <Label className='text-sm font-medium text-gray-500'>
                    Mã giảm giá
                  </Label>
                  <Input
                    value={voucherCode}
                    onChange={(e) => setVoucherCode(e.target.value)}
                    placeholder='Nhập mã voucher'
                  />
                  <div className='mt-2 text-sm'>
                    <button
                      type='button'
                      onClick={() => setVoucherDialogOpen(true)}
                      className='font-medium text-primary transition-colors hover:text-primary/80'
                    >
                      Xem các mã giảm giá đang có
                    </button>
                  </div>
                </div>
                <div className='space-y-3'>
                  <div className='flex items-center justify-between'>
                    <Label className='text-sm font-medium text-gray-700'>
                      Sử dụng điểm tích lũy
                    </Label>
                    <button
                      type='button'
                      aria-pressed={usePointReward}
                      onClick={() => {
                        setUsePointReward((prev) => {
                          const next = !prev;
                          setUsedPoint(next ? userPoints : 0);
                          return next;
                        });
                      }}
                      className={`inline-flex h-6 w-12 items-center rounded-full p-1 transition-colors ${
                        usePointReward ? 'bg-primary' : 'bg-gray-200'
                      }`}
                    >
                      <span
                        className={`h-4 w-4 rounded-full bg-white shadow transition-transform ${
                          usePointReward ? 'translate-x-6' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                  <p className='text-sm text-gray-600 font-medium'>
                    Hiện đang có <span className='text-primary'>{userPoints.toLocaleString('vi-VN')}</span> điểm
                    {usePointReward && (
                      <span className='text-green-600'> • Đã áp dụng {userPoints.toLocaleString('vi-VN')} điểm</span>
                    )}
                  </p>
                </div>
              </div>
            </div>

            <Dialog
              open={voucherDialogOpen}
              onOpenChange={setVoucherDialogOpen}
            >
              <DialogContent className='max-w-xl'>
                <DialogHeader>
                  <DialogTitle>Danh sách mã giảm giá</DialogTitle>
                  <DialogDescription>
                    Bấm vào mã để áp dụng vào đơn hàng.
                  </DialogDescription>
                </DialogHeader>
                <div className='space-y-3'>
                  {vouchersLoading && (
                    <p className='py-6 text-center text-sm text-gray-500'>
                      Đang tải mã giảm giá...
                    </p>
                  )}
                  {!vouchersLoading && availableVouchers.length === 0 && (
                    <p className='py-6 text-center text-sm text-gray-500'>
                      Không có mã giảm giá khả dụng.
                    </p>
                  )}
                  {availableVouchers
                    .filter((voucher) => voucher.couponCode)
                    .map((voucher) => (
                      <div
                        key={voucher.promotionId}
                        className='rounded-lg border border-gray-200 p-4'
                      >
                        <div className='flex items-start justify-between gap-4'>
                          <div>
                            <p className='font-semibold text-gray-900'>
                              {voucher.couponCode}
                            </p>
                            <p className='text-sm text-gray-600'>
                              {voucher.name}
                            </p>
                            {voucher.minOrderAmount &&
                              voucher.minOrderAmount > 0 && (
                                <p className='text-xs text-gray-500'>
                                  Đơn tối thiểu{' '}
                                  {voucher.minOrderAmount.toLocaleString(
                                    'vi-VN',
                                  )}
                                  ₫
                                </p>
                              )}
                          </div>
                          <div className='text-right'>
                            <p className='text-xs text-gray-500'>Hết hạn</p>
                            <p className='text-sm font-medium text-gray-900'>
                              {voucher.endDate
                                ? new Date(voucher.endDate).toLocaleDateString(
                                    'vi-VN',
                                  )
                                : '—'}
                            </p>
                          </div>
                        </div>
                        <div className='mt-3 flex justify-end'>
                          <Button
                            type='button'
                            variant='outline'
                            onClick={() =>
                              applyVoucher(voucher.couponCode as string)
                            }
                          >
                            Áp dụng
                          </Button>
                        </div>
                      </div>
                    ))}
                </div>
                <DialogFooter className='mt-4'>
                  <Button
                    variant='outline'
                    onClick={() => setVoucherDialogOpen(false)}
                  >
                    Đóng
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            {/* Payment Method */}
            <div className='mb-6 rounded-lg bg-white p-4 shadow'>
              <h2 className='mb-4 text-lg font-semibold'>
                Phương thức thanh toán
              </h2>
              <RadioGroup
                value={paymentMethod}
                onValueChange={(value) =>
                  setPaymentMethod(value as PaymentMethod)
                }
              >
                <div className='flex flex-col gap-3'>
                  {PAYMENT_METHODS.map((pm) => {
                    const paymentMethodId = `payment-${pm.value}`;

                    return (
                      <Label
                        key={pm.value}
                        htmlFor={paymentMethodId}
                        className={`flex cursor-pointer items-center rounded-md border p-4 transition-colors hover:bg-gray-50 ${
                          paymentMethod === pm.value
                            ? 'border-primary bg-primary/5'
                            : 'border-gray-200'
                        }`}
                      >
                        <RadioGroupItem
                          value={pm.value}
                          id={paymentMethodId}
                          className='h-4 w-4'
                        />
                        <span className='ml-3 text-sm font-medium text-gray-700'>
                          {pm.label}
                        </span>
                      </Label>
                    );
                  })}
                </div>
              </RadioGroup>
            </div>

            {/* Terms */}
            <div className='mb-6 rounded-lg bg-white p-4 shadow'>
              <div className='flex items-center'>
                <Checkbox
                  checked={agreedTerms}
                  onCheckedChange={(checked) =>
                    setAgreedTerms(Boolean(checked))
                  }
                />
                <Label className='ml-2 text-sm font-medium text-gray-500'>
                  Tôi đã đọc và đồng ý với{' '}
                  <span className='text-primary'>Điều khoản và điều kiện</span>
                </Label>
              </div>
            </div>

            {/* Place Order */}
            <Button
              className='bg-primary text-primary-foreground hover:bg-primary/90 w-full'
              disabled={!canPlaceOrder}
              onClick={handlePlaceOrder}
            >
              {isSubmitting ? 'Đang xử lý...' : 'Đặt hàng'}
            </Button>
          </div>

          {/* Order Summary Sidebar */}
          <aside className='order-1 mb-6 h-fit rounded-lg bg-white p-6 shadow lg:sticky lg:top-20 lg:order-2 lg:col-span-1 lg:mb-0'>
            <h2 className='mb-4 text-xl font-semibold'>Tóm tắt đơn hàng</h2>
            <div className='space-y-2 border-b pb-4'>
              {checkoutItems.map((item) => (
                <CheckoutItemRow
                  key={item.variant.variantId}
                  item={item}
                />
              ))}
            </div>
            <div className='mt-3 flex flex-col gap-2 text-sm text-gray-600'>
              <div className='flex justify-between'>
                <span>Tạm tính</span>
                <span>{displayedSubtotal.toLocaleString('vi-VN')}₫</span>
              </div>
              <div className='flex justify-between'>
                <span>Phí vận chuyển</span>
                <span>
                  {shippingFee > 0
                    ? `${shippingFee.toLocaleString('vi-VN')}₫`
                    : 'Chọn địa chỉ'}
                </span>
              </div>
            </div>
            <div className='mt-3 border-t pt-3'>
              <div className='flex justify-between font-semibold text-gray-900'>
                <span>Tổng cộng</span>
                <span className='text-red-500'>
                  {(displayedSubtotal + shippingFee).toLocaleString('vi-VN')}₫
                </span>
              </div>
            </div>
          </aside>
        </div>
      </main>

      {/* Success Dialog */}
      <Dialog
        open={confirmOpen}
        onOpenChange={handleSuccessDialogOpenChange}
      >
        <DialogContent className='max-h-[80vh] overflow-auto sm:max-w-md'>
          <DialogTitle className='sr-only'>Đặt hàng thành công</DialogTitle>
          <ConfirmOrderModal
            orderId={createdOrderId}
            customerName={name.trim()}
            paymentMethodLabel={selectedPaymentMethodLabel}
            orderDate={new Date().toLocaleString('vi-VN')}
            items={checkoutItems.map((item) => ({
              name: item.product.name,
              quantity: item.quantity,
              price: item.variant.price,
              image: item.variant.images[0] || item.product.images[0] || '',
            }))}
            totalAmount={displayedSubtotal + shippingFee}
            redirectCountdown={redirectCountdown}
            onViewOrder={() => {
              if (redirectTimer.current) clearTimeout(redirectTimer.current);
              closeActionRef.current = 'view-order';
              setConfirmOpen(false);
              clearAllItems().catch((err) =>
                console.error('Error clearing cart before order details:', err),
              );
              router.push(`/account/orders/${createdOrderId}`);
            }}
            onContinueShopping={() => {
              if (redirectTimer.current) clearTimeout(redirectTimer.current);
              closeActionRef.current = 'continue-shopping';
              setConfirmOpen(false);
              clearAllItems().catch((err) =>
                console.error(
                  'Error clearing cart before continuing shopping:',
                  err,
                ),
              );
              router.push('/products');
            }}
          />
        </DialogContent>
      </Dialog>
    </>
  );
};

export default CheckoutPage;
