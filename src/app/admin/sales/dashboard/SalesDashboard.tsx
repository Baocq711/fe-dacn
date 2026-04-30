'use client';

import Link from 'next/link';
import {
	Area,
	AreaChart,
	Bar,
	BarChart,
	CartesianGrid,
	Pie,
	PieChart,
	Cell,
	XAxis,
	YAxis,
} from 'recharts';
import {
	CircleDollarSign,
	PackageCheck,
	ShoppingCart,
	Truck,
	TrendingUp,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
	ChartContainer,
	ChartLegend,
	ChartLegendContent,
	ChartTooltip,
	ChartTooltipContent,
	type ChartConfig,
} from '@/components/ui/chart';
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from '@/components/ui/table';

const salesTrend = [
	{ month: 'Jan', revenue: 36800, orders: 642 },
	{ month: 'Feb', revenue: 39400, orders: 688 },
	{ month: 'Mar', revenue: 42600, orders: 742 },
	{ month: 'Apr', revenue: 45200, orders: 786 },
	{ month: 'May', revenue: 48800, orders: 835 },
	{ month: 'Jun', revenue: 52400, orders: 902 },
];

const orderStatus = [
	{ status: 'Pending', value: 17, fill: 'var(--color-pending)' },
	{ status: 'Packing', value: 26, fill: 'var(--color-packing)' },
	{ status: 'Shipping', value: 41, fill: 'var(--color-shipping)' },
	{ status: 'Completed', value: 16, fill: 'var(--color-completed)' },
];

const topProducts = [
	{ name: 'Hydra Boost Serum', sold: 742, revenue: 18550 },
	{ name: 'Velvet Matte Lipstick', sold: 688, revenue: 14448 },
	{ name: 'Repairing Hair Mask', sold: 534, revenue: 11214 },
	{ name: 'Daily SPF 50+', sold: 492, revenue: 12300 },
	{ name: 'AHA Body Lotion', sold: 408, revenue: 8160 },
];

const channelRevenue = [
	{ channel: 'Website', value: 124800 },
	{ channel: 'Mobile App', value: 95200 },
	{ channel: 'Marketplace', value: 64200 },
	{ channel: 'Store', value: 43800 },
];

const statCards = [
	{
		title: 'Net Revenue',
		value: '$524,000',
		trend: '+12.8% month over month',
		icon: CircleDollarSign,
	},
	{
		title: 'Total Orders',
		value: '4,595',
		trend: '+9.4% month over month',
		icon: ShoppingCart,
	},
	{
		title: 'Fulfillment Rate',
		value: '96.2%',
		trend: 'On-time shipping +3.1%',
		icon: Truck,
	},
	{
		title: 'Completed Deliveries',
		value: '4,418',
		trend: '177 orders in progress',
		icon: PackageCheck,
	},
];

const trendConfig = {
	revenue: {
		label: 'Revenue',
		color: '#f43f5e',
	},
	orders: {
		label: 'Orders',
		color: '#22d3ee',
	},
} satisfies ChartConfig;

const channelConfig = {
	value: {
		label: 'Revenue',
		color: '#14b8a6',
	},
} satisfies ChartConfig;

const statusConfig = {
	pending: {
		label: 'Pending',
		color: '#f59e0b',
	},
	packing: {
		label: 'Packing',
		color: '#8b5cf6',
	},
	shipping: {
		label: 'Shipping',
		color: '#3b82f6',
	},
	completed: {
		label: 'Completed',
		color: '#22c55e',
	},
} satisfies ChartConfig;

const quickActions = [
	{ label: 'Orders Management', href: '/admin/sales/orders' },
	{ label: 'Products Management', href: '/admin/sales/products' },
	{ label: 'Vouchers Management', href: '/admin/sales/vouchers' },
	{ label: 'Revenue Analytics', href: '/admin/sales/revenue' },
];

const SalesDashboard = () => {
	return (
		<div className='mt-6 rounded-lg bg-white px-4 py-6 shadow sm:px-6'>
			<div className='flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between'>
				<div>
					<h1 className='text-2xl font-bold text-gray-900'>Sales Dashboard</h1>
					<p className='mt-1 text-sm text-gray-500'>
						Sales performance overview, order status and best-selling products.
					</p>
				</div>

				<div className='flex flex-wrap gap-2'>
					{quickActions.map((action) => (
						<Button
							key={action.href}
							asChild
							size='sm'
							variant='outline'
						>
							<Link href={action.href}>{action.label}</Link>
						</Button>
					))}
				</div>
			</div>

			<section className='mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4'>
				{statCards.map((item) => {
					const Icon = item.icon;

					return (
						<div
							key={item.title}
							className='rounded-xl border border-gray-200 bg-gradient-to-br from-white to-rose-50/30 p-4'
						>
							<div className='flex items-center justify-between'>
								<p className='text-sm font-medium text-gray-500'>{item.title}</p>
								<Icon className='h-5 w-5 text-rose-600' />
							</div>
							<p className='mt-3 text-2xl font-bold text-gray-900'>{item.value}</p>
							<p className='mt-1 text-xs text-emerald-600'>{item.trend}</p>
						</div>
					);
				})}
			</section>

			<section className='mt-6 grid grid-cols-1 gap-4 xl:grid-cols-12'>
				<div className='rounded-xl border border-gray-200 p-4 xl:col-span-8'>
					<div className='mb-4 flex items-center justify-between'>
						<div>
							<h2 className='text-base font-semibold text-gray-900'>Revenue & Orders Trend</h2>
							<p className='text-xs text-gray-500'>Last 6 months performance</p>
						</div>
						<div className='flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-600'>
							<TrendingUp className='h-3.5 w-3.5' />
							Steady growth
						</div>
					</div>

					<ChartContainer
						config={trendConfig}
						className='h-[280px] w-full'
					>
						<AreaChart data={salesTrend}>
							<CartesianGrid vertical={false} />
							<XAxis
								dataKey='month'
								tickLine={false}
								axisLine={false}
							/>
							<YAxis
								tickLine={false}
								axisLine={false}
							/>
							<ChartTooltip content={<ChartTooltipContent />} />
							<Area
								type='monotone'
								dataKey='revenue'
								stroke='var(--color-revenue)'
								fill='var(--color-revenue)'
								fillOpacity={0.16}
								strokeWidth={2}
							/>
							<Area
								type='monotone'
								dataKey='orders'
								stroke='var(--color-orders)'
								fill='var(--color-orders)'
								fillOpacity={0.1}
								strokeWidth={2}
							/>
							<ChartLegend content={<ChartLegendContent />} />
						</AreaChart>
					</ChartContainer>
				</div>

				<div className='rounded-xl border border-gray-200 p-4 xl:col-span-4'>
					<div className='mb-4'>
						<h2 className='text-base font-semibold text-gray-900'>Order Status Mix</h2>
						<p className='text-xs text-gray-500'>Current distribution by processing stage</p>
					</div>

					<ChartContainer
						config={statusConfig}
						className='h-[280px] w-full'
					>
						<PieChart>
							<ChartTooltip content={<ChartTooltipContent nameKey='status' />} />
							<Pie
								data={orderStatus}
								dataKey='value'
								nameKey='status'
								innerRadius={52}
								outerRadius={88}
								paddingAngle={3}
							>
								{orderStatus.map((entry) => (
									<Cell
										key={entry.status}
										fill={entry.fill}
									/>
								))}
							</Pie>
							<ChartLegend content={<ChartLegendContent nameKey='status' />} />
						</PieChart>
					</ChartContainer>
				</div>
			</section>

			<section className='mt-6 grid grid-cols-1 gap-4 xl:grid-cols-12'>
				<div className='rounded-xl border border-gray-200 p-4 xl:col-span-5'>
					<div className='mb-4'>
						<h2 className='text-base font-semibold text-gray-900'>Revenue by Channel</h2>
						<p className='text-xs text-gray-500'>Sales contribution across channels</p>
					</div>

					<ChartContainer
						config={channelConfig}
						className='h-[260px] w-full'
					>
						<BarChart data={channelRevenue}>
							<CartesianGrid vertical={false} />
							<XAxis
								dataKey='channel'
								tickLine={false}
								axisLine={false}
							/>
							<YAxis
								tickLine={false}
								axisLine={false}
							/>
							<ChartTooltip content={<ChartTooltipContent />} />
							<Bar
								dataKey='value'
								fill='var(--color-value)'
								radius={[8, 8, 0, 0]}
							/>
						</BarChart>
					</ChartContainer>
				</div>

				<div className='rounded-xl border border-gray-200 p-4 xl:col-span-7'>
					<div className='mb-4'>
						<h2 className='text-base font-semibold text-gray-900'>Top Selling Products</h2>
						<p className='text-xs text-gray-500'>Best-selling products by units and revenue</p>
					</div>

					<div className='overflow-x-auto'>
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Product</TableHead>
									<TableHead className='text-right'>Units Sold</TableHead>
									<TableHead className='text-right'>Revenue</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{topProducts.map((item) => (
									<TableRow key={item.name}>
										<TableCell className='font-medium'>{item.name}</TableCell>
										<TableCell className='text-right'>{item.sold}</TableCell>
										<TableCell className='text-right'>${item.revenue.toLocaleString()}</TableCell>
									</TableRow>
								))}
							</TableBody>
						</Table>
					</div>
				</div>
			</section>
		</div>
	);
};

export default SalesDashboard;
