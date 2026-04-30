
import Image from 'next/image';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Table, TableBody, TableHeader, TableRow, TableHead, TableCell, } from "@/components/ui/table";
import orderList from '@/lib/mockData/mockOrder';
import { useEffect, useState } from "react";
import { OrderStatus } from "@/types/order";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from '@/components/ui/dropdown-menu';

const STATUS_TABS: { label: string; value: OrderStatus | 'ALL' }[] = [
  { label: 'Tất cả', value: 'ALL' },
  { label: 'Chờ xác nhận', value: 'PENDING' },
  { label: 'Đã xác nhận', value: 'CONFIRMED' },
  { label: 'Đang đóng gói', value: 'PACKING' },
  { label: 'Đã giao cho đơn vị vận chuyển', value: 'HANDED_TO_CARRIER' },
  { label: 'Đang giao hàng', value: 'SHIPPING' },
  { label: 'Hoàn thành', value: 'COMPLETED' },
  { label: 'Hủy đơn', value: 'CANCELLED' },
  { label: 'Trả hàng', value: 'RETURNED' },
  { label: 'Hoàn tiền', value: 'REFUNDED' },
  
];

const STATUS_COLORS: Record<string, string> = {
    PENDING: 'bg-yellow-100 text-yellow-800',
    CONFIRMED: 'bg-green-100 text-green-800',
    PACKING: 'bg-orange-100 text-orange-800',
    HANDED_TO_CARRIER: 'bg-purple-100 text-purple-800',
    SHIPPING: 'bg-blue-100 text-blue-800',
    COMPLETED: 'bg-green-100 text-green-800',
    CANCELLED: 'bg-red-100 text-red-800',
    RETURNED: 'bg-gray-100 text-gray-800',
    REFUNDED: 'bg-blue-100 text-blue-800',
};

const NEXT_STATUS: Partial<Record<OrderStatus, OrderStatus>> = {
    
    PENDING: 'CONFIRMED',
    CONFIRMED: 'PACKING',
    PACKING: 'HANDED_TO_CARRIER',
    HANDED_TO_CARRIER: 'SHIPPING',
    SHIPPING: 'COMPLETED',
    
};

const NEXT_STATUS_LABEL: Partial<Record<OrderStatus, string>> = {
    PENDING: 'Xác nhận',
    CONFIRMED: 'Đang xử lý',
    PACKING: 'Đang đóng gói',
    HANDED_TO_CARRIER: 'Đã giao cho đơn vị vận chuyển',
    SHIPPING: 'Đang giao hàng',
    COMPLETED: 'Hoàn thành',
    CANCELLED: 'Hủy đơn',
    RETURNED: 'Trả hàng',
    REFUNDED: 'Hoàn tiền',
};

const SummaryForm = () => {
    const [showPayment, setShowPayment] = useState(false)
    const [openAttachment, setOpenAttachment] = useState(false)
    const [selectedFile, setSelectedFile] = useState<any>(null)
    const raw = String(orderList[0].status ?? '');
    const initialKey = raw.toUpperCase().replace(/[^A-Z0-9]+/g, '_');
    const [currentStatus, setCurrentStatus] = useState<string>(initialKey);

    const handleSelectChange = (orderId: string, newKey: string) => {
        setCurrentStatus(newKey);
    };

    return (
                <div className="p-6">
                    <div className="mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                        <p className="flex justify-between items-end">
                            <span className="font-semibold text-black-600 mr-2">
                                
                            Order Date:
                            </span>
                            <span className="text-right pr-2">
                                {new Date(orderList[0].orderDate).toLocaleString()}
                            </span>
                        </p>

                        <p className="flex justify-between items-end">
                            <span className="font-semibold text-black-600 mr-2">Total Amount:</span>
                            <span className="font-semibold text-[#ff786cff] text-right pr-2">
                                ${orderList[0].totalAmount.toFixed(2)}
                            </span>
                        </p>

                        <p className="flex justify-between items-end">
                            <span className="font-semibold text-black-600 mr-2">Status:</span>
                            {
                                (() => {
                                    const statusKey = currentStatus;
                                    const statusClass = STATUS_COLORS[statusKey] ?? 'bg-gray-100 text-gray-600';

                                    const options = Object.entries(NEXT_STATUS_LABEL);

                                    return (
                                        <Select
                                            value={statusKey}
                                            onValueChange={(value) => handleSelectChange(orderList[0].id, value)}
                                        >
                                            <SelectTrigger className={`h-8 ml-2 w-fit rounded-md border ${statusClass}`}>
                                                <SelectValue placeholder={raw} />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {!options.some(([k]) => k === statusKey) && (
                                                    <SelectItem value={statusKey}>{raw}</SelectItem>
                                                )}
                                                {options.map(([key, label]) => (
                                                    <SelectItem key={key} value={key}>
                                                        {label}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    );
                                })()
                            }
                        </p>

                        <div>
                            <p
                                onClick={() => setShowPayment(!showPayment)}
                                className="flex justify-between items-end cursor-pointer"
                            >
                                <span className="font-semibold text-black mr-2">
                                Payment:
                                </span>
                                <span className="text-right pr-2">
                                {orderList[0].payment.method} - {orderList[0].payment.status}
                                </span>
                            </p>

                            {showPayment && (
                                <div className="mt-3 border-t pt-3 text-sm text-gray-600 space-y-2">
                                    <p><strong>Transaction ID:</strong> {orderList[0].payment.transactionId}</p>
                                    <p><strong>Amount:</strong> ${orderList[0].payment.amount}</p>
                                    <p><strong>Status:</strong> {orderList[0].payment.status}</p>
                                    <p>
                                        <strong>Paid At:</strong>{' '}
                                        {new Date(orderList[0].payment.paidAt).toLocaleString()}
                                    </p>
                                    <p>
                                        <strong>Attachments:</strong>{' '}
                                        {orderList[0].payment.attachments.map((file) => (
                                        <button
                                            key={file.id}
                                            onClick={() => {
                                            setSelectedFile(file)
                                            setOpenAttachment(true)
                                            }}
                                            className="text-[#ff786cff] hover:underline"
                                        >
                                            View {file.filename}
                                        </button>
                                        ))}
                                        <Dialog open={openAttachment} onOpenChange={setOpenAttachment}>
                                            <DialogContent className="max-w-2xl">
                                                <DialogHeader>
                                                <DialogTitle>{selectedFile?.filename}</DialogTitle>
                                                </DialogHeader>

                                                <iframe
                                                src={selectedFile?.url}
                                                className="w-full h-[500px] rounded-md border"
                                                />

                                                <DialogFooter>
                                                <Button variant="outline" onClick={() => setOpenAttachment(false)}>
                                                    Close
                                                </Button>
                                                </DialogFooter>
                                            </DialogContent>
                                        </Dialog>
                                    </p>
                                </div>
                            )}
                            </div>
                    </div>

                    <h3 className="text-lg font-semibold mb-4 border-t pt-4">Customer Information</h3>
                    <div className="mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                        <p className="flex justify-between items-end">
                            <span className="font-semibold text-black-600 mr-2">
                                Customer Name:
                            </span>
                            <span className="text-right pr-2">
                                {orderList[0].customerName.name}
                            </span>
                        </p>

                        <p className="flex min-w-0 items-end justify-between gap-2">
                            <span className="font-semibold text-black-600 mr-2">Email:</span>
                            <span className="min-w-0 break-all text-right pr-2">
                                {orderList[0].customerName.email}
                            </span>
                        </p>
                        
                        <p className="flex justify-between items-end">
                            <span className="font-semibold text-black-600 mr-2">Phone:</span>
                            <span className="text-right pr-2">
                                {orderList[0].customerName.phone || 'N/A'}
                            </span>
                        </p>

                        <p className="flex justify-between items-end">
                            <span className="font-semibold text-black-600 mr-2">Address:</span>
                            <span className="text-right pr-2">
                                {orderList[0].customerName.address || 'N/A'}
                            </span>
                        </p>

                    </div>


                    <h3 className="text-lg font-semibold mb-4 border-t pt-4">Items List</h3>
                    <div className="max-h-64 overflow-y-auto pr-2">
                        <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>
                                            SKU
                                        </TableHead>
                                        <TableHead>
                                            Product
                                        </TableHead>
                                        <TableHead>
                                            Quantity
                                        </TableHead>
                                        <TableHead>
                                            Price
                                        </TableHead>
                                        <TableHead>
                                            Total
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {orderList[0].items.map((item) => (
                                        <TableRow key={item.productId}>
                                            <TableCell>{item.productId}</TableCell>
                                            <TableCell>
                                                <div className="flex items-center space-x-4">
                                                    <Image
                                                        src={item.img}
                                                        alt={item.name}
                                                        width={48}
                                                        height={48}
                                                        className="w-12 h-12 object-cover rounded"
                                                        unoptimized
                                                    />
                                                    <span>{item.name}</span>
                                                </div>
                                            </TableCell>
                                            <TableCell>{item.quantity}</TableCell>
                                            <TableCell>${item.price.toFixed(2)}</TableCell>
                                            <TableCell>${(item.quantity * item.price).toFixed(2)}</TableCell>
                                        </TableRow>
                            
                                    ))}

                                </TableBody>
                            </Table>
                        
                    </div>
                </div>

    );
};

export default SummaryForm;