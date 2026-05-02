'use client';

import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

// Mock data types
interface RewardConfig {
  pointToVndRatio: number;
  minPointToRedeem: number;
  maxPointPerOrder: number;
}

interface RewardableProduct {
  productId: string;
  name: string;
  basePrice: number;
  canUseRewardPoints: boolean;
}

// Mock data
const MOCK_CONFIG: RewardConfig = {
  pointToVndRatio: 1000,
  minPointToRedeem: 10000,
  maxPointPerOrder: 500000,
};

const MOCK_PRODUCTS: RewardableProduct[] = [
  {
    productId: 'p1',
    name: 'Áo thun cotton basic',
    basePrice: 150000,
    canUseRewardPoints: true,
  },
  {
    productId: 'p2',
    name: 'Quần jean skinny',
    basePrice: 350000,
    canUseRewardPoints: true,
  },
  {
    productId: 'p3',
    name: 'Giày thể thao nữ',
    basePrice: 450000,
    canUseRewardPoints: false,
  },
  {
    productId: 'p4',
    name: 'Túi xách tay da',
    basePrice: 600000,
    canUseRewardPoints: true,
  },
  {
    productId: 'p5',
    name: 'Dép quai hậu',
    basePrice: 120000,
    canUseRewardPoints: false,
  },
];

export default function RewardManagement() {
  const [config, setConfig] = useState<RewardConfig>(MOCK_CONFIG);
  const [products, setProducts] = useState<RewardableProduct[]>(MOCK_PRODUCTS);
  const [saving, setSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProducts, setSelectedProducts] = useState<Set<string>>(
    new Set(
      MOCK_PRODUCTS.filter((p) => p.canUseRewardPoints).map((p) => p.productId),
    ),
  );

  const handleConfigChange = (field: string, value: number) => {
    setConfig({ ...config, [field]: value });
  };

  const handleProductToggle = (productId: string) => {
    const newSelected = new Set(selectedProducts);
    if (newSelected.has(productId)) {
      newSelected.delete(productId);
    } else {
      newSelected.add(productId);
    }
    setSelectedProducts(newSelected);
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Update products list with new selections
      const updatedProducts = products.map((product) => ({
        ...product,
        canUseRewardPoints: selectedProducts.has(product.productId),
      }));
      setProducts(updatedProducts);

      toast.success('Cập nhật cài đặt rewards thành công');
    } catch (error) {
      toast.error('Không thể cập nhật rewards');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setConfig(MOCK_CONFIG);
    setSelectedProducts(
      new Set(
        MOCK_PRODUCTS.filter((p) => p.canUseRewardPoints).map(
          (p) => p.productId,
        ),
      ),
    );
  };

  return (
    <div className='mt-8 space-y-6 rounded-lg bg-white p-6 shadow'>
      <div>
        <h1 className='text-2xl font-bold text-gray-900'>
          Quản Lý Điểm Thưởng
        </h1>
        <p className='mt-2 text-sm text-gray-600'>
          Cấu hình tỷ lệ điểm thưởng và chọn sản phẩm cho phép sử dụng điểm
        </p>
      </div>

      {/* Config Section */}
      <Card className='p-6'>
        <h2 className='mb-4 text-lg font-semibold text-gray-900'>
          Cấu Hình Điểm Thưởng
        </h2>

        <div className='grid gap-4 md:grid-cols-3'>
          <div>
            <label className='mb-2 block text-sm font-medium text-gray-700'>
              Tỷ Lệ Điểm → VND
            </label>
            <Input
              type='number'
              value={config.pointToVndRatio}
              onChange={(e) =>
                handleConfigChange(
                  'pointToVndRatio',
                  parseFloat(e.target.value),
                )
              }
              placeholder='Nhập tỷ lệ'
              min='1'
              step='0.1'
            />
            <p className='mt-1 text-xs text-gray-500'>
              Ví dụ: 1 điểm = 1000 VND
            </p>
          </div>

          <div>
            <label className='mb-2 block text-sm font-medium text-gray-700'>
              Điểm Tối Thiểu Để Đổi
            </label>
            <Input
              type='number'
              value={config.minPointToRedeem}
              onChange={(e) =>
                handleConfigChange(
                  'minPointToRedeem',
                  parseFloat(e.target.value),
                )
              }
              placeholder='Nhập điểm'
              min='0'
              step='1'
            />
          </div>

          <div>
            <label className='mb-2 block text-sm font-medium text-gray-700'>
              Điểm Tối Đa Mỗi Đơn
            </label>
            <Input
              type='number'
              value={config.maxPointPerOrder}
              onChange={(e) =>
                handleConfigChange(
                  'maxPointPerOrder',
                  parseFloat(e.target.value),
                )
              }
              placeholder='Nhập điểm (tùy chọn)'
              min='0'
              step='1'
            />
          </div>
        </div>
      </Card>

      {/* Products Section */}
      <Card className='p-6'>
        <div className='mb-4 flex items-center justify-between'>
          <h2 className='text-lg font-semibold text-gray-900'>
            Sản Phẩm Cho Phép Dùng Điểm
          </h2>
          <div className='w-64'>
            <Input
              type='text'
              placeholder='Tìm kiếm sản phẩm...'
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className='overflow-x-auto'>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className='w-12'>
                  <Checkbox
                    checked={
                      products.length > 0 &&
                      selectedProducts.size === products.length
                    }
                    onCheckedChange={(checked) => {
                      if (checked) {
                        setSelectedProducts(
                          new Set(products.map((p) => p.productId)),
                        );
                      } else {
                        setSelectedProducts(new Set());
                      }
                    }}
                    className='data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground focus:ring-primary border-gray-300 bg-white focus:ring-2 focus:ring-offset-0'
                  />
                </TableHead>
                <TableHead>Tên Sản Phẩm</TableHead>
                <TableHead className='text-right'>Giá Cơ Bản</TableHead>
                <TableHead className='text-center'>Cho Phép Điểm</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((product) => (
                <TableRow key={product.productId}>
                  <TableCell>
                    <Checkbox
                      checked={selectedProducts.has(product.productId)}
                      onCheckedChange={() =>
                        handleProductToggle(product.productId)
                      }
                      className='data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground focus:ring-primary border-gray-300 bg-white focus:ring-2 focus:ring-offset-0'
                    />
                  </TableCell>
                  <TableCell className='font-medium'>{product.name}</TableCell>
                  <TableCell className='text-right'>
                    {product.basePrice.toLocaleString('vi-VN')} VND
                  </TableCell>
                  <TableCell className='text-center'>
                    <div className='inline-flex items-center justify-center rounded-full bg-gray-100 px-3 py-1'>
                      <span className='text-sm font-medium'>
                        {selectedProducts.has(product.productId) ? '✓' : '✗'}
                      </span>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {products.length === 0 && (
          <div className='py-8 text-center'>
            <p className='text-gray-500'>Không có sản phẩm nào</p>
          </div>
        )}
      </Card>

      {/* Action Buttons */}
      <div className='flex gap-3'>
        <Button
          onClick={handleSave}
          disabled={saving}
          className='gap-2'
        >
          {saving && <Loader2 className='h-4 w-4 animate-spin' />}
          Lưu Thay Đổi
        </Button>
        <Button
          onClick={handleReset}
          variant='outline'
          disabled={saving}
        >
          Đặt Lại
        </Button>
      </div>
    </div>
  );
}
