'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
} from '@/components/ui/breadcrumb';
import NavigatePanel from '@/features/product/components/navigate-panel';
import SummaryForm from '@/features/order/components/SummaryForm';
import OrderTimeline from '@/features/order/components/OrderTimeline';
import {
  getManagementOrder,
  getPaymentByOrderId,
  getShipmentByOrderId,
  updateOrderStatus,
} from '@/features/order/services/order.service';
import type {
  OrderDetail,
  Payment,
  Shipment,
} from '@/features/order/types/order.types';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';

const steps = [
  { id: 'summary', label: 'Order Summary', completed: true },
  { id: 'tracking', label: 'Tracking & Shipment', completed: true },
  { id: 'refunds', label: 'Refunds & Returns', completed: true },
];

const AdminOrderDetailsPage = () => {
  const searchParams = useSearchParams();
  const params = useParams();
  const orderId = params?.id as string | undefined;
  const [currentStep, setCurrentStep] = useState(() => {
    const initial = searchParams?.get('step');
    return initial ?? 'summary';
  });
  const [orderDetail, setOrderDetail] = useState<OrderDetail | null>(null);
  const [payment, setPayment] = useState<Payment | null>(null);
  const [shipment, setShipment] = useState<Shipment | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const sp = searchParams?.get('step');
    setCurrentStep(sp ?? 'summary');
  }, [searchParams]);

  useEffect(() => {
    if (!orderId) return;

    let mounted = true;
    setLoading(true);

    Promise.all([
      getManagementOrder(orderId),
      getPaymentByOrderId(orderId),
      getShipmentByOrderId(orderId),
    ])
      .then(([orderData, paymentData, shipmentData]) => {
        if (!mounted) return;
        setOrderDetail(orderData);
        setPayment(paymentData);
        setShipment(shipmentData);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [orderId]);

  const handleStepClick = (stepId: string) => {
    setCurrentStep(stepId);
  };

  const stepOrder = steps.map((s) => s.id);

  const handleBack = () => {
    const idx = stepOrder.indexOf(currentStep);
    if (idx > 0) setCurrentStep(stepOrder[idx - 1]);
  };

  const handleContinue = () => {
    const idx = stepOrder.indexOf(currentStep);
    if (idx < stepOrder.length - 1) setCurrentStep(stepOrder[idx + 1]);
  };

  const order = orderDetail?.order ?? null;

  const orderForLegacyComponents = useMemo(() => {
    if (!order) return null;

    return {
      id: order.orderId,
      status: order.status,
      customerName: {
        name: order.userId ?? 'N/A',
        email: '',
        phone: '',
      },
      totalAmount: order.finalAmount ?? 0,
      paymentMethod: order.paymentMethod ?? payment?.paymentMethod ?? '',
      paymentStatus: order.paymentStatus ?? payment?.status ?? '',
      shipmentStatus: order.shipmentStatus ?? shipment?.status ?? '',
      createdAt: order.createdAt,
      items: orderDetail?.orderItems ?? orderDetail?.items ?? [],
      shipment,
      payment,
      raw: orderDetail,
    };
  }, [order, orderDetail, payment, shipment]);

  const handleSubmit = async () => {
    if (!order?.orderId || !order.status) return;
    setSaving(true);
    try {
      await updateOrderStatus(order.orderId, order.status);
      const refreshed = await getManagementOrder(order.orderId);
      setOrderDetail(refreshed);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className='mt-6 flex min-h-[50vh] items-center justify-center rounded-lg bg-white shadow'>
        <Loader2 className='h-8 w-8 animate-spin text-gray-400' />
      </div>
    );
  }

  if (!orderForLegacyComponents) {
    return (
      <div className='mt-6 rounded-lg bg-white p-8 text-center shadow'>
        <p className='text-gray-500'>Không tìm thấy đơn hàng.</p>
      </div>
    );
  }

  const orderShortId = orderForLegacyComponents.id.slice(0, 8);

  return (
    <div className='mt-6 flex flex-col gap-6 rounded-lg bg-white px-2 py-4 shadow'>
      <div className='w-full'>
        <div className='flex w-full items-center justify-between pr-4'>
          <div className='whitespace-nowrap'>
            <h1 className='p-4 text-2xl font-bold'>Chi tiết đơn hàng</h1>
            <p className='ml-4 text-gray-600'>
              Quản lý đơn hàng #{orderShortId}
            </p>
          </div>

          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink href='/'>Home &gt;</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbItem>
                <BreadcrumbLink href='/admin'>Sales &gt;</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbItem>
                <BreadcrumbLink href='/admin/sales/orders'>
                  Đơn hàng &gt;
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbItem>
                <BreadcrumbPage className='text-primary font-semibold'>
                  {orderShortId}
                </BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </div>
      </div>

      <NavigatePanel
        steps={steps}
        currentStep={currentStep}
        onStepClick={handleStepClick}
      />

      <div className='px-4'>
        {currentStep === 'summary' && <SummaryForm />}
        {currentStep === 'tracking' && <OrderTimeline />}
        {currentStep === 'refunds' && (
          <div className='rounded-lg border p-4 text-sm text-gray-600'>
            Refund/return data hiện lấy từ order API. Nếu cần thao tác refund
            riêng, backend cần expose endpoint refund theo order.
          </div>
        )}
      </div>

      <div className='flex justify-between px-4 pb-4'>
        <Button
          variant='outline'
          onClick={handleBack}
          disabled={currentStep === stepOrder[0]}
        >
          Quay lại
        </Button>
        <div className='flex gap-2'>
          <Button
            variant='outline'
            onClick={handleSubmit}
            disabled={saving}
          >
            {saving ? 'Saving...' : 'Save'}
          </Button>
          <Button
            onClick={handleContinue}
            disabled={currentStep === stepOrder[stepOrder.length - 1]}
          >
            Tiếp theo
          </Button>
        </div>
      </div>
    </div>
  );
};

export default AdminOrderDetailsPage;
