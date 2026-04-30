'use client';

import Link from 'next/link';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
} from 'recharts';
import {
  BadgeCheck,
  CircleCheckBig,
  KeyRound,
  ShieldCheck,
  TrendingUp,
  UserPlus,
  Users,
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

const userGrowthSeries = [
  { month: 'Jan', activeUsers: 2890, newUsers: 120 },
  { month: 'Feb', activeUsers: 2960, newUsers: 138 },
  { month: 'Mar', activeUsers: 3040, newUsers: 154 },
  { month: 'Apr', activeUsers: 3150, newUsers: 171 },
  { month: 'May', activeUsers: 3230, newUsers: 165 },
  { month: 'Jun', activeUsers: 3348, newUsers: 182 },
];

const roleCoverage = [
  { role: 'Admin', users: 12 },
  { role: 'Manager', users: 38 },
  { role: 'Sales', users: 54 },
  { role: 'Support', users: 21 },
  { role: 'Accountant', users: 17 },
];

const accessRequests = [
  {
    id: 'AR-1007',
    request: 'Enable export_reports permission',
    requester: 'Le Minh Hai',
    role: 'Manager',
    priority: 'High',
  },
  {
    id: 'AR-1013',
    request: 'Grant user_create and user_edit',
    requester: 'Pham Thanh Truc',
    role: 'Support',
    priority: 'Medium',
  },
  {
    id: 'AR-1022',
    request: 'Revoke voucher_delete permission',
    requester: 'Tran Quoc Bao',
    role: 'Sales',
    priority: 'Low',
  },
  {
    id: 'AR-1026',
    request: 'Temporary admin access (24h)',
    requester: 'Nguyen Thu Huong',
    role: 'Accountant',
    priority: 'High',
  },
];

const userGrowthConfig = {
  activeUsers: {
    label: 'Active users',
    color: '#22c55e',
  },
  newUsers: {
    label: 'New users',
    color: '#38bdf8',
  },
} satisfies ChartConfig;

const roleConfig = {
  users: {
    label: 'Assigned users',
    color: '#a855f7',
  },
} satisfies ChartConfig;

const dashboardStats = [
  {
    title: 'Total Users',
    value: '3,348',
    trend: '+5.8% this month',
    icon: Users,
    trendColor: 'text-emerald-600',
  },
  {
    title: 'New Users',
    value: '182',
    trend: '+10.3% this month',
    icon: UserPlus,
    trendColor: 'text-emerald-600',
  },
  {
    title: 'Active Roles',
    value: '8',
    trend: '2 roles updated this week',
    icon: BadgeCheck,
    trendColor: 'text-emerald-600',
  },
  {
    title: 'Pending Access Requests',
    value: '14',
    trend: 'Need approval',
    icon: KeyRound,
    trendColor: 'text-amber-600',
  },
];

const quickActions = [
  { label: 'User Management', href: '/admin/users' },
  { label: 'Role Management', href: '/admin/roles' },
  { label: 'Department Management', href: '/admin/department' },
  { label: 'Account Settings', href: '/admin/account' },
];

const AdminDashboard = () => {
  return (
    <div className='mt-6 rounded-lg bg-white px-4 py-6 shadow sm:px-6'>
      <div className='flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between'>
        <div>
          <h1 className='text-2xl font-bold text-gray-900'>Admin Dashboard</h1>
          <p className='mt-1 text-sm text-gray-500'>
            Overview of user management and permission governance.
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
        {dashboardStats.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className='rounded-xl border border-gray-200 bg-linear-to-br from-white to-sky-50/40 p-4'
            >
              <div className='flex items-center justify-between'>
                <p className='text-sm font-medium text-gray-500'>
                  {item.title}
                </p>
                <Icon className='h-5 w-5 text-sky-600' />
              </div>
              <p className='mt-3 text-2xl font-bold text-gray-900'>
                {item.value}
              </p>
              <p className={`mt-1 text-xs ${item.trendColor}`}>{item.trend}</p>
            </div>
          );
        })}
      </section>

      <section className='mt-6 grid grid-cols-1 gap-4 xl:grid-cols-12'>
        <div className='rounded-xl border border-gray-200 p-4 xl:col-span-8'>
          <div className='mb-4 flex items-center justify-between'>
            <div>
              <h2 className='text-base font-semibold text-gray-900'>
                User Growth Trend
              </h2>
              <p className='text-xs text-gray-500'>
                Active and new users in the last 6 months
              </p>
            </div>
            <div className='flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-600'>
              <TrendingUp className='h-3.5 w-3.5' />
              Healthy onboarding
            </div>
          </div>

          <ChartContainer
            config={userGrowthConfig}
            className='h-70 w-full'
          >
            <AreaChart data={userGrowthSeries}>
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
                dataKey='activeUsers'
                stroke='var(--color-activeUsers)'
                fill='var(--color-activeUsers)'
                fillOpacity={0.15}
                strokeWidth={2}
              />
              <Area
                type='monotone'
                dataKey='newUsers'
                stroke='var(--color-newUsers)'
                fill='var(--color-newUsers)'
                fillOpacity={0.1}
                strokeWidth={2}
              />
              <ChartLegend content={<ChartLegendContent />} />
            </AreaChart>
          </ChartContainer>
        </div>

        <div className='rounded-xl border border-gray-200 p-4 xl:col-span-4'>
          <div className='mb-4'>
            <h2 className='text-base font-semibold text-gray-900'>
              Role Coverage
            </h2>
            <p className='text-xs text-gray-500'>
              Number of users assigned per role
            </p>
          </div>

          <ChartContainer
            config={roleConfig}
            className='h-70 w-full'
          >
            <BarChart data={roleCoverage}>
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey='role'
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
              />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar
                dataKey='users'
                fill='var(--color-users)'
                radius={[8, 8, 0, 0]}
              />
            </BarChart>
          </ChartContainer>
        </div>
      </section>

      <section className='mt-6 rounded-xl border border-gray-200 p-4'>
        <div className='mb-4 flex items-center justify-between'>
          <div>
            <h2 className='text-base font-semibold text-gray-900'>
              Permission Approval Queue
            </h2>
            <p className='text-xs text-gray-500'>
              Recent user access and permission change requests
            </p>
          </div>
          <div className='flex items-center gap-1 text-xs text-gray-500'>
            <CircleCheckBig className='h-4 w-4 text-emerald-600' />9 requests
            resolved today
          </div>
        </div>

        <div className='overflow-x-auto'>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Request ID</TableHead>
                <TableHead>Requested Permission</TableHead>
                <TableHead>Requester</TableHead>
                <TableHead>Role</TableHead>
                <TableHead className='text-right'>Priority</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {accessRequests.map((request) => (
                <TableRow key={request.id}>
                  <TableCell className='font-medium'>{request.id}</TableCell>
                  <TableCell>{request.request}</TableCell>
                  <TableCell>{request.requester}</TableCell>
                  <TableCell>{request.role}</TableCell>
                  <TableCell className='text-right'>
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                        request.priority === 'High'
                          ? 'bg-red-100 text-red-700'
                          : request.priority === 'Medium'
                            ? 'bg-amber-100 text-amber-700'
                            : 'bg-emerald-100 text-emerald-700'
                      }`}
                    >
                      {request.priority}
                    </span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        <div className='mt-4 flex items-center gap-2 text-xs text-gray-500'>
          <ShieldCheck className='h-4 w-4' />
          Tip: review high-priority permission requests first and enforce least
          privilege.
        </div>
      </section>
    </div>
  );
};

export default AdminDashboard;
