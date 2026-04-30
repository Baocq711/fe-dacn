'use client';

import {
	Bar,
	BarChart,
	CartesianGrid,
	Cell,
	Pie,
	PieChart,
	XAxis,
	YAxis,
	Area,
	AreaChart,
} from 'recharts';
import {
	Package,
	DollarSign,
	TrendingUp,
	ShoppingCart,
	Boxes,
} from 'lucide-react';

import {
	Breadcrumb,
	BreadcrumbItem,
	BreadcrumbLink,
	BreadcrumbList,
	BreadcrumbPage,
} from '@/components/ui/breadcrumb';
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

const monthlyPerformance = [
	{ month: 'Jan', revenue: 9200, orders: 120 },
	{ month: 'Feb', revenue: 10600, orders: 138 },
	{ month: 'Mar', revenue: 11250, orders: 145 },
	{ month: 'Apr', revenue: 12380, orders: 161 },
	{ month: 'May', revenue: 13640, orders: 176 },
	{ month: 'Jun', revenue: 14890, orders: 192 },
];

const categoryPerformance = [
	{ category: 'Skincare', sold: 2840 },
	{ category: 'Makeup', sold: 2330 },
	{ category: 'Haircare', sold: 1680 },
	{ category: 'Bodycare', sold: 1210 },
];

const inventoryDistribution = [
	{ status: 'In stock', value: 64, fill: 'var(--color-inStock)' },
	{ status: 'Low stock', value: 24, fill: 'var(--color-lowStock)' },
	{ status: 'Out of stock', value: 12, fill: 'var(--color-outStock)' },
];

const topProducts = [
	{ name: 'Hydra Boost Serum', sold: 742, revenue: 18550, growth: '+18.2%' },
	{ name: 'Velvet Matte Lipstick', sold: 688, revenue: 14448, growth: '+14.5%' },
	{ name: 'Repairing Hair Mask', sold: 534, revenue: 11214, growth: '+9.8%' },
	{ name: 'Daily SPF 50+', sold: 492, revenue: 12300, growth: '+7.9%' },
	{ name: 'AHA Body Lotion', sold: 408, revenue: 8160, growth: '+6.4%' },
];

const kpis = [
	{
		title: 'Total Products',
		value: '1,286',
		subtitle: '+4.3% vs last month',
		icon: Package,
	},
	{
		title: 'Total Revenue',
		value: '$71,960',
		subtitle: '+12.6% vs last month',
		icon: DollarSign,
	},
	{
		title: 'Units Sold',
		value: '8,060',
		subtitle: '+9.2% vs last month',
		icon: ShoppingCart,
	},
	{
		title: 'Inventory Health',
		value: '88%',
		subtitle: 'Target >= 85%',
		icon: Boxes,
	},
];

const revenueConfig = {
	revenue: {
		label: 'Revenue',
		color: '#fb7185',
	},
	orders: {
		label: 'Orders',
		color: '#38bdf8',
	},
} satisfies ChartConfig;

const categoryConfig = {
	sold: {
		label: 'Units sold',
		color: '#f97316',
	},
} satisfies ChartConfig;

const inventoryConfig = {
	inStock: {
		label: 'In stock',
		color: '#22c55e',
	},
	lowStock: {
		label: 'Low stock',
		color: '#f59e0b',
	},
	outStock: {
		label: 'Out of stock',
		color: '#ef4444',
	},
} satisfies ChartConfig;

const ProductStatisticsPage = () => {
	return (
		<main className='mt-6 rounded-lg bg-white px-4 py-6 shadow sm:px-6'>
			<div className='flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between'>
				<div>
					<h1 className='text-2xl font-bold text-gray-900'>Product Statistics</h1>
					<p className='mt-1 text-sm text-gray-500'>
						Track product performance, sales trend, and inventory health.
					</p>
				</div>

				<Breadcrumb>
					<BreadcrumbList>
						<BreadcrumbItem>
							<BreadcrumbLink href='/'>Home &gt;</BreadcrumbLink>
						</BreadcrumbItem>
						<BreadcrumbItem>
							<BreadcrumbLink href='/admin'>Admin &gt;</BreadcrumbLink>
						</BreadcrumbItem>
						<BreadcrumbItem>
							<BreadcrumbLink href='/admin/sales/products'>Products &gt;</BreadcrumbLink>
						</BreadcrumbItem>
						<BreadcrumbItem>
							<BreadcrumbPage className='font-semibold text-primary'>
								Statistics
							</BreadcrumbPage>
						</BreadcrumbItem>
					</BreadcrumbList>
				</Breadcrumb>
			</div>

			<section className='mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4'>
				{kpis.map((item) => {
					const Icon = item.icon;

					return (
						<div
							key={item.title}
							className='rounded-xl border border-gray-200 bg-gradient-to-br from-white to-rose-50/30 p-4'
						>
							<div className='flex items-center justify-between'>
								<p className='text-sm font-medium text-gray-500'>{item.title}</p>
								<Icon className='h-5 w-5 text-rose-500' />
							</div>
							<p className='mt-3 text-2xl font-bold text-gray-900'>{item.value}</p>
							<p className='mt-1 text-xs text-emerald-600'>{item.subtitle}</p>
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
							Growing steadily
						</div>
					</div>

					<ChartContainer
						config={revenueConfig}
						className='h-[280px] w-full'
					>
						<AreaChart data={monthlyPerformance}>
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
								fillOpacity={0.15}
								strokeWidth={2}
							/>
							<Area
								type='monotone'
								dataKey='orders'
								stroke='var(--color-orders)'
								fill='var(--color-orders)'
								fillOpacity={0.12}
								strokeWidth={2}
							/>
							<ChartLegend content={<ChartLegendContent />} />
						</AreaChart>
					</ChartContainer>
				</div>

				<div className='rounded-xl border border-gray-200 p-4 xl:col-span-4'>
					<div className='mb-4'>
						<h2 className='text-base font-semibold text-gray-900'>Inventory Status</h2>
						<p className='text-xs text-gray-500'>Distribution by stock level</p>
					</div>

					<ChartContainer
						config={inventoryConfig}
						className='h-[280px] w-full'
					>
						<PieChart>
							<ChartTooltip content={<ChartTooltipContent nameKey='status' />} />
							<Pie
								data={inventoryDistribution}
								dataKey='value'
								nameKey='status'
								innerRadius={55}
								outerRadius={90}
								paddingAngle={3}
							>
								{inventoryDistribution.map((entry) => (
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
						<h2 className='text-base font-semibold text-gray-900'>Top Categories</h2>
						<p className='text-xs text-gray-500'>Units sold by category</p>
					</div>

					<ChartContainer
						config={categoryConfig}
						className='h-[260px] w-full'
					>
						<BarChart data={categoryPerformance}>
							<CartesianGrid vertical={false} />
							<XAxis
								dataKey='category'
								tickLine={false}
								axisLine={false}
							/>
							<YAxis
								tickLine={false}
								axisLine={false}
							/>
							<ChartTooltip content={<ChartTooltipContent />} />
							<Bar
								dataKey='sold'
								fill='var(--color-sold)'
								radius={[8, 8, 0, 0]}
							/>
						</BarChart>
					</ChartContainer>
				</div>

				<div className='rounded-xl border border-gray-200 p-4 xl:col-span-7'>
					<div className='mb-4'>
						<h2 className='text-base font-semibold text-gray-900'>Top Selling Products</h2>
						<p className='text-xs text-gray-500'>Best sellers by volume and revenue</p>
					</div>

					<div className='overflow-x-auto'>
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Product Name</TableHead>
									<TableHead className='text-right'>Units Sold</TableHead>
									<TableHead className='text-right'>Revenue</TableHead>
									<TableHead className='text-right'>Growth</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{topProducts.map((product) => (
									<TableRow key={product.name}>
										<TableCell className='font-medium'>{product.name}</TableCell>
										<TableCell className='text-right'>{product.sold}</TableCell>
										<TableCell className='text-right'>
											${product.revenue.toLocaleString()}
										</TableCell>
										<TableCell className='text-right text-emerald-600'>
											{product.growth}
										</TableCell>
									</TableRow>
								))}
							</TableBody>
						</Table>
					</div>
				</div>
			</section>
		</main>
	);
};

export default ProductStatisticsPage;
