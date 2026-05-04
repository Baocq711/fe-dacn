import { apiRequest } from '@/lib/api/http';
import type {
  ListOrdersResponse,
  Order,
} from '@/features/order/types/order.types';
import type {
  ProductListResponse,
  CategoryListResponse,
  Product,
  Category,
} from '@/features/product/types/product.types';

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

export interface RevenueTrendPoint {
  date: string;
  revenue: number;
  orders: number;
}

export async function fetchRevenueTrend(
  days: number,
): Promise<RevenueTrendPoint[]> {
  const fetchLimit = Math.min(days * 15, 300);
  const res = await apiRequest<ListOrdersResponse>('/orders/management', {
    query: { limit: fetchLimit, page: 1, orderBy: 'createdAt', order: 0 },
  }).catch(() => ({ orders: [], pagination: { totalItems: 0 } }));

  const orders = (res as ListOrdersResponse).orders ?? [];
  const now = new Date();

  // Pre-fill all days in the period (oldest → newest)
  const map = new Map<string, RevenueTrendPoint>();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const label = `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
    map.set(key, { date: label, revenue: 0, orders: 0 });
  }

  const cutoff = new Date(now);
  cutoff.setDate(cutoff.getDate() - days);

  for (const order of orders) {
    if (!order.createdAt) continue;
    const d = new Date(order.createdAt);
    if (d < cutoff) continue;
    const key = d.toISOString().slice(0, 10);
    const point = map.get(key);
    if (point) {
      point.revenue += order.finalAmount ?? 0;
      point.orders += 1;
    }
  }

  return [...map.values()];
}

export async function fetchRecentOrders(limit = 8): Promise<Order[]> {
  const res = await apiRequest<ListOrdersResponse>('/orders/management', {
    query: { limit, page: 1, orderBy: 'createdAt', order: 0 },
  }).catch(() => ({ orders: [], pagination: { totalItems: 0 } }));
  return (res as ListOrdersResponse).orders ?? [];
}

// ─── Revenue Report ───────────────────────────────────────────────────────────

export interface RevenueReport {
  grossRevenue: number;
  refundedAmount: number;
  netRevenue: number;
  aov: number;
  orderCount: number;
  refundedCount: number;
  trendData: RevenueTrendPoint[];
  statusBreakdown: { status: string; count: number; revenue: number }[];
}

export async function fetchRevenueReport(days: number): Promise<RevenueReport> {
  const fetchLimit = Math.min(days * 20, 500);

  const [allOrdersRes, refundedRes] = await Promise.all([
    apiRequest<ListOrdersResponse>('/orders/management', {
      query: { limit: fetchLimit, page: 1, orderBy: 'createdAt', order: 0 },
    }).catch(() => ({ orders: [], pagination: { totalItems: 0 } })),
    apiRequest<ListOrdersResponse>('/orders/management', {
      query: {
        limit: fetchLimit,
        page: 1,
        status: 'refunded',
        orderBy: 'createdAt',
        order: 0,
      },
    }).catch(() => ({ orders: [], pagination: { totalItems: 0 } })),
  ]);

  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);

  const allOrders = ((allOrdersRes as ListOrdersResponse).orders ?? []).filter(
    (o) => o.createdAt && new Date(o.createdAt) >= cutoff,
  );

  const refundedOrders = (
    (refundedRes as ListOrdersResponse).orders ?? []
  ).filter((o) => o.createdAt && new Date(o.createdAt) >= cutoff);

  const grossRevenue = allOrders.reduce(
    (sum, o) => sum + (o.finalAmount ?? 0),
    0,
  );
  const refundedAmount = refundedOrders.reduce(
    (sum, o) => sum + (o.finalAmount ?? 0),
    0,
  );
  const netRevenue = grossRevenue - refundedAmount;
  const orderCount = allOrders.length;
  const aov = orderCount > 0 ? grossRevenue / orderCount : 0;

  // Build trend
  const now = new Date();
  const map = new Map<string, RevenueTrendPoint>();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const label = `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
    map.set(key, { date: label, revenue: 0, orders: 0 });
  }
  for (const order of allOrders) {
    if (!order.createdAt) continue;
    const key = new Date(order.createdAt).toISOString().slice(0, 10);
    const point = map.get(key);
    if (point) {
      point.revenue += order.finalAmount ?? 0;
      point.orders += 1;
    }
  }

  // Status breakdown
  const statusMap = new Map<string, { count: number; revenue: number }>();
  for (const order of allOrders) {
    const s = order.status ?? 'unknown';
    const entry = statusMap.get(s) ?? { count: 0, revenue: 0 };
    entry.count += 1;
    entry.revenue += order.finalAmount ?? 0;
    statusMap.set(s, entry);
  }
  const statusBreakdown = [...statusMap.entries()]
    .map(([status, { count, revenue }]) => ({ status, count, revenue }))
    .sort((a, b) => b.revenue - a.revenue);

  return {
    grossRevenue,
    refundedAmount,
    netRevenue,
    aov,
    orderCount,
    refundedCount: refundedOrders.length,
    trendData: [...map.values()],
    statusBreakdown,
  };
}

// ─── Product Statistics ───────────────────────────────────────────────────────

export interface LowStockVariant {
  variantId: string;
  productId?: string;
  sku?: string;
  name: string;
  stock: number;
  lowStockThreshold: number;
  productName?: string;
}

export interface LowStockVariantsResponse {
  variants: LowStockVariant[];
  pagination: { totalItems: number; totalPages: number; currentPage: number };
}

export interface CategoryWithCount extends Category {
  productCount: number;
}

export interface ProductStatistics {
  totalProducts: number;
  activeProducts: number;
  totalCategories: number;
  lowStockCount: number;
  recentProducts: Product[];
  categoriesWithCount: CategoryWithCount[];
  lowStockVariants: LowStockVariant[];
}

export async function fetchLowStockVariants(
  limit = 10,
): Promise<{ variants: LowStockVariant[]; total: number }> {
  try {
    const res = await apiRequest<LowStockVariantsResponse>(
      '/inventory/management/low-stock-variants',
      { query: { limit, page: 1 } },
    );
    const variants = (res as LowStockVariantsResponse).variants ?? [];
    const total =
      (res as LowStockVariantsResponse).pagination?.totalItems ??
      variants.length;
    return { variants, total };
  } catch {
    return { variants: [], total: 0 };
  }
}

export async function fetchProductStatistics(): Promise<ProductStatistics> {
  const [productsRes, categoriesRes, lowStockRes] = await Promise.all([
    apiRequest<ProductListResponse>('/products', {
      query: { limit: 10, page: 1, orderBy: 'createdAt', order: 0 },
    }).catch(() => ({ products: [], pagination: { totalItems: 0 } })),
    apiRequest<CategoryListResponse>('/categories', {
      query: { limit: 20, page: 1 },
    }).catch(() => ({ categories: [], pagination: { totalItems: 0 } })),
    fetchLowStockVariants(10),
  ]);

  const products = (productsRes as ProductListResponse).products ?? [];
  const totalProducts =
    (productsRes as ProductListResponse).pagination?.totalItems ?? 0;
  const activeProducts = products.filter((p) => p.isActive).length;

  const categories = (categoriesRes as CategoryListResponse).categories ?? [];
  const totalCategories =
    (categoriesRes as CategoryListResponse).pagination?.totalItems ?? 0;

  // Fetch product count per category (top 8 categories)
  const topCategories = categories.slice(0, 8);
  const countResults = await Promise.all(
    topCategories.map((cat) =>
      apiRequest<ProductListResponse>('/products', {
        query: { limit: 1, page: 1, categoryId: cat.categoryId },
      })
        .then((r) => (r as ProductListResponse).pagination?.totalItems ?? 0)
        .catch(() => 0),
    ),
  );

  const categoriesWithCount: CategoryWithCount[] = topCategories.map(
    (cat, i) => ({ ...cat, productCount: countResults[i] }),
  );

  return {
    totalProducts,
    activeProducts,
    totalCategories,
    lowStockCount: lowStockRes.total,
    recentProducts: products,
    categoriesWithCount,
    lowStockVariants: lowStockRes.variants,
  };
}
