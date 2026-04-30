'use client';

import {
	Area,
	AreaChart,
	Bar,
	BarChart,
	CartesianGrid,
	Cell,
	Pie,
	PieChart,
	XAxis,
	YAxis,
} from 'recharts';
import {
	CircleDollarSign,
	CreditCard,
	Percent,
	ReceiptText,
	TrendingUp,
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

const monthlyRevenue = [
	{ month: 'Jan', revenue: 36800, orders: 680, refund: 1200 },
	{ month: 'Feb', revenue: 39200, orders: 710, refund: 1080 },
	{ month: 'Mar', revenue: 41800, orders: 758, refund: 1310 },
	{ month: 'Apr', revenue: 45500, orders: 804, refund: 1490 },
	{ month: 'May', revenue: 48100, orders: 852, refund: 1680 },
	{ month: 'Jun', revenue: 52600, orders: 914, refund: 1740 },
];

const salesChannels = [
	{ channel: 'Website', revenue: 124800 },
	{ channel: 'Mobile App', revenue: 95200 },
	{ channel: 'Marketplace', revenue: 64500 },
	{ channel: 'Retail Store', revenue: 43200 },
];

const paymentMethods = [
	{ method: 'Card', value: 46, fill: 'var(--color-card)' },
	{ method: 'E-Wallet', value: 31, fill: 'var(--color-wallet)' },
	{ method: 'COD', value: 18, fill: 'var(--color-cod)' },
	{ method: 'Bank Transfer', value: 5, fill: 'var(--color-bank)' },
];

const monthlySummary = [
	{ month: 'Jan', gross: 38000, refund: 1200, net: 36800, margin: '28.4%' },
	{ month: 'Feb', gross: 40280, refund: 1080, net: 39200, margin: '29.1%' },
	{ month: 'Mar', gross: 43110, refund: 1310, net: 41800, margin: '30.0%' },
	{ month: 'Apr', gross: 46990, refund: 1490, net: 45500, margin: '30.6%' },
	{ month: 'May', gross: 49780, refund: 1680, net: 48100, margin: '31.2%' },
	{ month: 'Jun', gross: 54340, refund: 1740, net: 52600, margin: '31.8%' },
];

const kpis = [
	{
		title: 'Total Net Revenue',
		value: '$264,000',
		subtitle: '+11.8% vs previous 6 months',
		icon: CircleDollarSign,
	},
	{
		title: 'Average Order Value',
		value: '$56.7',
		subtitle: '+3.2% month over month',
		icon: ReceiptText,
	},
	{
		title: 'Refund Rate',
		value: '3.1%',
		subtitle: '-0.4% vs previous period',
		icon: Percent,
	},
	{
		title: 'Online Payment Share',
		value: '82%',
		subtitle: '+5.6% adoption growth',
		icon: CreditCard,
	},
];

const trendConfig = {
	revenue: {
		label: 'Revenue',
		color: '#f43f5e',
	},
	orders: {
		label: 'Orders',
		color: '#06b6d4',
	},
	refund: {
		label: 'Refund',
		color: '#f59e0b',
	},
} satisfies ChartConfig;

const channelConfig = {
	revenue: {
		label: 'Revenue',
		color: '#14b8a6',
	},
} satisfies ChartConfig;

const paymentConfig = {
	card: {
		label: 'Card',
		color: '#3b82f6',
	},
	wallet: {
		label: 'E-Wallet',
		color: '#8b5cf6',
	},
	cod: {
		label: 'COD',
		color: '#f97316',
	},
	bank: {
		label: 'Bank Transfer',
		color: '#22c55e',
	},
} satisfies ChartConfig;

const RevenueStatisticsPage = () => {
	return (
		<main className='mt-6 rounded-lg bg-white px-4 py-6 shadow sm:px-6'>
			<div className='flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between'>
				<div>
					<h1 className='text-2xl font-bold text-gray-900'>Revenue Statistics</h1>
					<p className='mt-1 text-sm text-gray-500'>
						Monitor revenue growth, channel contribution, and payment behavior.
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
							<BreadcrumbLink href='/admin/sales/orders'>Sales &gt;</BreadcrumbLink>
						</BreadcrumbItem>
						<BreadcrumbItem>
							<BreadcrumbPage className='font-semibold text-primary'>
								Revenue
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
							className='rounded-xl border border-gray-200 bg-gradient-to-br from-white to-cyan-50/30 p-4'
						>
							<div className='flex items-center justify-between'>
								<p className='text-sm font-medium text-gray-500'>{item.title}</p>
								<Icon className='h-5 w-5 text-cyan-600' />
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
							<h2 className='text-base font-semibold text-gray-900'>Revenue Trend</h2>
							<p className='text-xs text-gray-500'>Net revenue, orders, and refund over 6 months</p>
						</div>
						<div className='flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-600'>
							<TrendingUp className='h-3.5 w-3.5' />
							Positive momentum
						</div>
					</div>

					<ChartContainer
						config={trendConfig}
						className='h-[280px] w-full'
					>
						<AreaChart data={monthlyRevenue}>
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
							<Area
								type='monotone'
								dataKey='refund'
								stroke='var(--color-refund)'
								fill='var(--color-refund)'
								fillOpacity={0.08}
								strokeWidth={2}
							/>
							<ChartLegend content={<ChartLegendContent />} />
						</AreaChart>
					</ChartContainer>
				</div>

				<div className='rounded-xl border border-gray-200 p-4 xl:col-span-4'>
					<div className='mb-4'>
						<h2 className='text-base font-semibold text-gray-900'>Payment Mix</h2>
						<p className='text-xs text-gray-500'>Order share by payment method</p>
					</div>

					<ChartContainer
						config={paymentConfig}
						className='h-[280px] w-full'
					>
						<PieChart>
							<ChartTooltip content={<ChartTooltipContent nameKey='method' />} />
							<Pie
								data={paymentMethods}
								dataKey='value'
								nameKey='method'
								innerRadius={52}
								outerRadius={90}
								paddingAngle={3}
							>
								{paymentMethods.map((entry) => (
									<Cell
										key={entry.method}
										fill={entry.fill}
									/>
								))}
							</Pie>
							<ChartLegend content={<ChartLegendContent nameKey='method' />} />
						</PieChart>
					</ChartContainer>
				</div>
			</section>

			<section className='mt-6 grid grid-cols-1 gap-4 xl:grid-cols-12'>
				<div className='rounded-xl border border-gray-200 p-4 xl:col-span-5'>
					<div className='mb-4'>
						<h2 className='text-base font-semibold text-gray-900'>Sales Channels</h2>
						<p className='text-xs text-gray-500'>Revenue contribution by channel</p>
					</div>

					<ChartContainer
						config={channelConfig}
						className='h-[260px] w-full'
					>
						<BarChart data={salesChannels}>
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
								dataKey='revenue'
								fill='var(--color-revenue)'
								radius={[8, 8, 0, 0]}
							/>
						</BarChart>
					</ChartContainer>
				</div>

				<div className='rounded-xl border border-gray-200 p-4 xl:col-span-7'>
					<div className='mb-4'>
						<h2 className='text-base font-semibold text-gray-900'>Monthly Revenue Breakdown</h2>
						<p className='text-xs text-gray-500'>Gross, refund, net and margin by month</p>
					</div>

					<div className='overflow-x-auto'>
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>Month</TableHead>
									<TableHead className='text-right'>Gross</TableHead>
									<TableHead className='text-right'>Refund</TableHead>
									<TableHead className='text-right'>Net</TableHead>
									<TableHead className='text-right'>Margin</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{monthlySummary.map((item) => (
									<TableRow key={item.month}>
										<TableCell className='font-medium'>{item.month}</TableCell>
										<TableCell className='text-right'>${item.gross.toLocaleString()}</TableCell>
										<TableCell className='text-right text-amber-600'>
											-${item.refund.toLocaleString()}
										</TableCell>
										<TableCell className='text-right'>${item.net.toLocaleString()}</TableCell>
										<TableCell className='text-right text-emerald-600'>
											{item.margin}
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

export default RevenueStatisticsPage;
