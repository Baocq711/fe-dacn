'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { MoreVertical, Plus } from 'lucide-react';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '../ui/table';
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from '../ui/dialog';
import { Checkbox } from '../ui/checkbox';
import { Input } from '../ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../ui/select';

const statusRequest = {
  PENDING: 'Pending',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
  REFUNDED: 'Refunded',
};
const orderList = [
  {
    id: 'ORD654321',
    date: '2024-05-28',
    total: '$200.00',
    status: 'Paid',
    items: [
      { name: 'Product A', quantity: 1, color: 'Blue' },
      { name: 'Product B', quantity: 2, color: 'Red' },
    ],
  },
  {
    id: 'ORD123456',
    date: '2024-05-20',
    total: '$150.00',
    status: 'Refunded',
    items: [{ name: 'Product C', quantity: 1, color: 'Green' }],
  },
];

const refundRequest = [
  {
    id: 'RFD123456',
    orderId: 'ORD654321',
    submittedDate: '2024-06-01',
    avatar: '/path/to/customer-avatar.jpg',
    customerName: 'John Doe',
    phone: '123-456-7890',
    email: 'john.doe@example.com',
    items: [
      {
        name: 'Product A',
        img: '/path/to/product-a.jpg',
        quantity: 1,
        color: 'Blue',
      },
      {
        name: 'Product B',
        img: '/path/to/product-b.jpg',
        quantity: 2,
        color: 'Red',
      },
    ],
    amount: '$150.00',
    discount: '$0.00',
    total: '$200.0',
    method: 'Original Payment Method',
    reason: 'Received damaged item',
    status: 'Pending',
    note: 'Customer reported that the item was damaged upon arrival and is requesting a refund.',
  },
];

const RefundsCustomer = () => {
  const [openRefundDetail, setOpenRefundDetail] = useState(false);
  const [selectedRefund, setSelectedRefund] = useState<any>(null);
  const [_newRequest, setNewRequest] = useState<any>(null);
  const [openRefundRequest, setOpenRefundRequest] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState<string>(
    orderList[0].id,
  );
  const selectedOrder =
    orderList.find((o) => o.id === selectedOrderId) ?? orderList[0];

  return (
    <div className='flex flex-col lg:flex-row'>
      <div className='lg:w-4.5/5 h-full w-full'>
        <div className='flex flex-col gap-4 md:flex-row md:items-center md:justify-between'>
          <div className='space-y-1'>
            <h2 className='mb-4 text-2xl font-semibold'>Refunds Management</h2>
            <p className='text-gray-600'>Manage your refund requests</p>
          </div>
          <div className='flex w-full items-center gap-2 md:w-auto md:gap-4'>
            <Input
              type='text'
              placeholder='Search by Order ID, Refund ID, etc.'
              className='focus:border-primary focus:ring-primary/50 h-8 min-w-0 flex-1 rounded border border-gray-300 px-3 py-2 focus:ring md:w-80 md:flex-none md:px-4'
            />
            <button
              className='bg-primary hover:bg-primary-dark inline-flex h-8 shrink-0 items-center gap-2 rounded px-2 py-1 text-white whitespace-nowrap'
              onClick={() => {
                setNewRequest(null);
                setOpenRefundRequest(true);
              }}
            >
              <Plus className='h-4 w-4' />
              <p className='text-sm font-medium'>New Refund</p>
            </button>
          </div>
        </div>

        <div className='mt-8 mb-4'>
          <h3 className='text-xl font-semibold'>All Refund Requests</h3>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Refund ID</TableHead>
                <TableHead>Order ID</TableHead>
                <TableHead>Submitted Date</TableHead>
                <TableHead>Items</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Method</TableHead>
                <TableHead>Reason</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {refundRequest.map((request) => (
                <TableRow
                  key={request.id}
                  onClick={() => {
                    setSelectedRefund(request);
                    setOpenRefundDetail(true);
                  }}
                  className='cursor-pointer'
                >
                  <TableCell>{request.id}</TableCell>
                  <TableCell>{request.orderId}</TableCell>
                  <TableCell>{request.submittedDate}</TableCell>
                  <TableCell>
                    {request.items.map((item, index) => (
                      <div key={index}>
                        {item.name} (Qty: {item.quantity})
                      </div>
                    ))}
                  </TableCell>
                  <TableCell>{request.amount}</TableCell>
                  <TableCell>{request.method}</TableCell>
                  <TableCell>{request.reason}</TableCell>
                  <TableCell>
                    <span
                      className={`rounded-full px-2 py-1 text-xs font-medium ${
                        request.status === statusRequest.PENDING
                          ? 'bg-yellow-100 text-yellow-800'
                          : request.status === statusRequest.APPROVED
                            ? 'bg-green-100 text-green-800'
                            : request.status === statusRequest.REJECTED
                              ? 'bg-red-100 text-red-800'
                              : 'text-white-800 bg-orange-700'
                      }`}
                    >
                      {request.status}
                    </span>
                  </TableCell>
                  <TableCell>
                    <button
                      className='text-primary hover:underline'
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedRefund(request);
                        setOpenRefundDetail(true);
                      }}
                    >
                      <MoreVertical className='h-4 w-4' />
                    </button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>

      <Dialog
        open={openRefundDetail}
        onOpenChange={setOpenRefundDetail}
      >
        <DialogContent className='max-h-[80vh] w-full overflow-auto sm:max-w-3xl'>
          <DialogTitle>Refund Details</DialogTitle>
          {selectedRefund ? (
            <div className='space-y-6'>
              <div className='flex flex-col gap-6 lg:flex-row'>
                {/* left - refund details content */}
                <div className='mb-6 flex flex-col gap-4 rounded-lg bg-gray-100 p-4 lg:w-3/5'>
                  <div className='flex flex-col gap-2'>
                    <div className='flex items-center gap-4 space-y-2'>
                      <h4 className='text-lg font-semibold'>
                        Refund ID: {selectedRefund.id}
                      </h4>
                      <span className='inline-block rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-800'>
                        {selectedRefund.status}
                      </span>
                    </div>
                    <div className='space-y-1'>
                      <p className='text-gray-600'>
                        Requested on: {selectedRefund.submittedDate}
                      </p>
                    </div>
                  </div>
                  <div className='flex flex-col gap-4 rounded-lg bg-gray-100'>
                    <h5 className='text-md font-medium'>Product</h5>
                    <div className='flex items-start gap-4'>
                      <Image
                        src={selectedRefund.items[0].img}
                        alt={selectedRefund.items[0].name}
                        width={96}
                        height={96}
                        className='h-24 w-24 rounded object-cover'
                      />
                      <div className='flex flex-col gap-1'>
                        <p className='font-medium'>
                          {selectedRefund.items[0].name}
                        </p>
                        <p className='text-sm text-gray-600'>
                          {selectedRefund.items[0].color}
                        </p>
                        <p className='text-sm text-gray-500'>
                          Qty: {selectedRefund.items[0].quantity}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className='flex flex-col rounded-lg bg-gray-100'>
                    <h5 className='text-md font-medium'>Refund Reason</h5>
                    <p className='mt-2 border-l-4 border-orange-200 pl-2 text-gray-600'>
                      {selectedRefund.reason}
                    </p>
                  </div>
                  <div className='mt-4 flex flex-col rounded-lg bg-gray-100'>
                    <h5 className='text-md font-medium'>Refund Proof</h5>
                    <div className='mt-2 flex items-start gap-4 rounded border-dashed bg-gray-100'>
                      <Image
                        src='/path/to/damaged-item.jpg'
                        alt='Refund Proof'
                        width={96}
                        height={96}
                        className='h-24 w-24 rounded object-cover'
                      />
                    </div>
                  </div>
                  <div>
                    <h5 className='text-md font-medium'>Refund Amount</h5>
                    <div className='mt-2 flex items-center justify-between rounded-lg'>
                      <p className='text-gray-600'>Subtotal:</p>
                      <p className='text-right text-lg font-semibold'>
                        {selectedRefund.amount}
                      </p>
                    </div>
                    <div className='mt-2 flex items-center justify-between rounded-lg'>
                      <p className='text-gray-600'>Discount:</p>
                      <p className='text-right text-lg font-semibold'>
                        {selectedRefund.discount}
                      </p>
                    </div>
                    <div className='mt-2 flex items-center justify-between border-t border-dashed border-gray-500 pt-2'>
                      <p className='font-semibold text-gray-600'>Total:</p>
                      <p className='text-right text-lg font-semibold'>
                        {selectedRefund.total}
                      </p>
                    </div>
                  </div>
                </div>
                {/* right - order summary */}
                <div className='mb-6 flex flex-col gap-4 rounded-lg bg-gray-100 p-4 lg:w-2/5'>
                  <div>
                    <h4 className='text-lg font-semibold'>Order Summary</h4>
                    <div className='mt-2 flex flex-col gap-1'>
                      <div className='flex items-center justify-between gap-2'>
                        <p className='text-gray-600'>Order ID </p>
                        <p className='text-right text-lg font-semibold'>
                          {selectedRefund.orderId}
                        </p>
                      </div>
                      <div className='flex w-full items-center justify-between'>
                        <p className='text-gray-600'>Status Order</p>
                        <span className='inline-block rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-800'>
                          Paid
                        </span>
                      </div>
                      {/* <div className="flex items-center justify-between w-full">
                                                <p className="text-gray-600">Payment Method</p>
                                                <p className="text-lg font-semibold text-right">
                                                    {selectedRefund.method}
                                                </p>
                                            </div> */}
                      <div className='flex w-full items-center justify-between'>
                        <p className='text-gray-600'>Order Date</p>
                        <p className='text-right text-lg font-semibold'>
                          2024-05-28
                        </p>
                      </div>
                      <div className='flex w-full items-center justify-between'>
                        <p className='text-gray-600'>Total Amount</p>
                        <p className='text-right text-lg font-semibold'>
                          {selectedRefund.total}
                        </p>
                      </div>
                      <button
                        className='text-primary mt-2 self-start rounded underline hover:text-orange-800'
                        onClick={() => {
                          // Handle view order details action
                        }}
                      >
                        View Order
                      </button>
                    </div>
                  </div>
                  <div className='border-t border-gray-300'>
                    <h4 className='mt-4 text-lg font-semibold'>
                      Customer Detail
                    </h4>
                  </div>
                  <div className='flex items-start gap-4'>
                    <Image
                      src={selectedRefund.avatar}
                      alt={selectedRefund.customerName}
                      width={96}
                      height={96}
                      className='h-24 w-24 rounded object-cover'
                    />
                    <div className='flex flex-col gap-1'>
                      <p className='font-medium'>
                        {selectedRefund.customerName}
                      </p>
                      <p className='text-sm text-gray-600'>
                        {selectedRefund.phone}
                      </p>
                      <p className='text-sm text-gray-500'>
                        {selectedRefund.email}
                      </p>
                    </div>
                  </div>
                  <div className='border-t border-gray-300'>
                    <h4 className='mt-4 text-lg font-semibold'>Activity</h4>
                    <div className='mt-2 flex flex-col gap-4 border-l-2 border-gray-300 pl-4'>
                      <div className='flex items-center gap-3'>
                        <span className='h-2 w-2 rounded-full bg-green-500'></span>
                        <p className='text-sm text-gray-600'>
                          Refund request submitted
                        </p>
                        <p className='ml-auto text-xs text-gray-400'>
                          2024-06-01 10:00 AM
                        </p>
                      </div>
                      <div className='flex items-center gap-3'>
                        <span className='h-2 w-2 rounded-full bg-yellow-500'></span>
                        <p className='text-sm text-gray-600'>
                          Refund request under review
                        </p>
                        <p className='ml-auto text-xs text-gray-400'>
                          2024-06-02 02:30 PM
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className='mt-4 flex justify-end gap-2'>
                <button
                  className='rounded border border-gray-300 bg-white px-4 py-2 text-gray-700 hover:bg-gray-200'
                  onClick={() => setOpenRefundDetail(false)}
                >
                  Cancel
                </button>
                {/* <button 
                                    className="rounded bg-[#ff786cff] px-4 py-2 text-white hover:bg-orange-600"
                                >
                                    Next
                                </button> */}
              </div>
            </div>
          ) : (
            <DialogDescription className='text-gray-600'>
              Select a refund request to view details
            </DialogDescription>
          )}
        </DialogContent>
      </Dialog>

      {/* refund request */}
      <Dialog
        open={openRefundRequest}
        onOpenChange={setOpenRefundRequest}
      >
        <DialogContent>
          <DialogTitle>New Refund Request</DialogTitle>
          <DialogDescription>
            Fill out the form below to initiate a refund request.
          </DialogDescription>
          {/* Refund request form content goes here */}

          <div className='space-y-4'>
            <p className='text-gray-500'>Order ID</p>
            <Select
              value={selectedOrderId}
              onValueChange={setSelectedOrderId}
            >
              <SelectTrigger className='focus:border-primary focus:ring-primary/50 w-full rounded border border-gray-300 px-4 py-2 focus:ring'>
                <SelectValue placeholder='Select order' />
              </SelectTrigger>
              <SelectContent>
                {orderList.map((order) => (
                  <SelectItem key={order.id} value={order.id}>
                    {order.id} - {order.date}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {/* Additional form fields for refund reason, proof upload, etc. */}
            <div>
              <p className='text-gray-500'>Select Items to Refund</p>
              <div className='mt-2 flex flex-col gap-2'>
                {selectedOrder.items.map((item, index) => (
                  <label
                    key={index}
                    className='flex items-center gap-2'
                  >
                    <Checkbox className='h-4 w-4' />
                    <span>
                      {item.name} (Qty: {item.quantity})
                    </span>
                  </label>
                ))}
              </div>
            </div>
            <div className='flex flex-col gap-2'>
              <p className='text-gray-500'>Refund Reason</p>
              <textarea
                className='focus:border-primary focus:ring-primary/50 w-full rounded border border-gray-300 px-4 py-2 focus:ring'
                rows={4}
                placeholder='Describe the reason for the refund request'
              ></textarea>
            </div>
            <div className='flex flex-col gap-2'>
              <p className='text-gray-500'>Upload Proof (optional)</p>

              <Input
                type='file'
                className='file:text-primary w-full text-sm text-gray-500 file:mr-4 file:rounded file:border-0 file:px-4 file:py-2 file:text-sm file:font-semibold hover:file:underline'
              />
            </div>
            <div className='flex justify-end gap-2'>
              <button
                className='rounded border border-gray-300 bg-white px-4 py-2 text-gray-700 hover:bg-gray-200'
                onClick={() => setOpenRefundRequest(false)}
              >
                Cancel
              </button>
              <button className='bg-primary hover:bg-primary-dark rounded px-4 py-2 text-white'>
                Submit
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default RefundsCustomer;
