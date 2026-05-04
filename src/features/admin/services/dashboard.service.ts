import { apiRequest } from '@/lib/api/http';
import type { ListOrdersResponse } from '@/features/order/types/order.types';
import type { ProductListResponse } from '@/features/product/types/product.types';
import type { CategoryListResponse } from '@/features/product/types/product.types';

export interface OrderStatusCounts {
  total: number;
  pending: number;
  confirmed: number;
  packing: number;
  delivering: number;
  completed: number;
  cancelled: number;
  returned: number;
  refunded: number;
}

export interface SalesDashboardStats {
  orderCounts: OrderStatusCounts;
  totalProducts: number;
  totalCategories: number;
}

async function getOrderCount(
  status?: string,
  paymentMethod?: string,
): Promise<number> {
  try {
    const res = await apiRequest<ListOrdersResponse>('/orders/management', {
      query: {
        limit: 1,
        page: 1,
        ...(status ? { status } : {}),
        ...(paymentMethod ? { paymentMethod } : {}),
      },
    });
    return res.pagination?.totalItems ?? 0;
  } catch {
    return 0;
  }
}

export interface PaymentMethodCounts {
  cod: number;
  bank_transfer: number;
  credit_card: number;
  e_wallet: number;
  vnpay: number;
  total: number;
}

export async function fetchPaymentMethodCounts(): Promise<PaymentMethodCounts> {
  const [cod, bank_transfer, credit_card, e_wallet, vnpay, total] =
    await Promise.all([
      getOrderCount(undefined, 'cod'),
      getOrderCount(undefined, 'bank_transfer'),
      getOrderCount(undefined, 'credit_card'),
      getOrderCount(undefined, 'e_wallet'),
      getOrderCount(undefined, 'vnpay'),
      getOrderCount(),
    ]);
  return { cod, bank_transfer, credit_card, e_wallet, vnpay, total };
}

export async function fetchSalesDashboardStats(): Promise<SalesDashboardStats> {
  const [
    total,
    pending,
    confirmed,
    packing,
    delivering,
    completed,
    cancelled,
    returned,
    refunded,
    productsRes,
    categoriesRes,
  ] = await Promise.all([
    getOrderCount(),
    getOrderCount('pending'),
    getOrderCount('confirmed'),
    getOrderCount('packing'),
    getOrderCount('delivering'),
    getOrderCount('completed'),
    getOrderCount('cancelled'),
    getOrderCount('returned'),
    getOrderCount('refunded'),
    apiRequest<ProductListResponse>('/products', {
      query: { limit: 1, page: 1 },
    }).catch(() => ({ products: [], pagination: { totalItems: 0 } })),
    apiRequest<CategoryListResponse>('/categories', {
      query: { limit: 1, page: 1 },
    }).catch(() => ({ categories: [], pagination: { totalItems: 0 } })),
  ]);

  return {
    orderCounts: {
      total,
      pending,
      confirmed,
      packing,
      delivering,
      completed,
      cancelled,
      returned,
      refunded,
    },
    totalProducts:
      (productsRes as ProductListResponse).pagination?.totalItems ?? 0,
    totalCategories:
      (categoriesRes as CategoryListResponse).pagination?.totalItems ?? 0,
  };
}

export interface AdminDashboardStats {
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  returnedOrders: number;
  totalProducts: number;
  totalCategories: number;
}

export async function fetchAdminDashboardStats(): Promise<AdminDashboardStats> {
  const [total, pending, completed, returned, productsRes, categoriesRes] =
    await Promise.all([
      getOrderCount(),
      getOrderCount('pending'),
      getOrderCount('completed'),
      getOrderCount('returned'),
      apiRequest<ProductListResponse>('/products', {
        query: { limit: 1, page: 1 },
      }).catch(() => ({ products: [], pagination: { totalItems: 0 } })),
      apiRequest<CategoryListResponse>('/categories', {
        query: { limit: 1, page: 1 },
      }).catch(() => ({ categories: [], pagination: { totalItems: 0 } })),
    ]);
  return {
    totalOrders: total,
    pendingOrders: pending,
    completedOrders: completed,
    returnedOrders: returned,
    totalProducts:
      (productsRes as ProductListResponse).pagination?.totalItems ?? 0,
    totalCategories:
      (categoriesRes as CategoryListResponse).pagination?.totalItems ?? 0,
  };
}
