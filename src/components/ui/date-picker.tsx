'use client';

import * as React from 'react';
import { CalendarIcon } from 'lucide-react';

import { Calendar } from '@/components/ui/calendar';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/components/ui/input-group';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';

function formatDateDisplay(date: Date | undefined) {
  if (!date) return '';
  return date.toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

function toYMD(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseYMD(value: string): Date | undefined {
  if (!value) return undefined;
  const [y, m, d] = value.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return isNaN(date.getTime()) ? undefined : date;
}

interface DatePickerInputProps {
  /** Giá trị dạng YYYY-MM-DD */
  value?: string;
  /** Callback trả về YYYY-MM-DD hoặc chuỗi rỗng */
  onChange?: (value: string) => void;
  disabled?: boolean;
  placeholder?: string;
  className?: string;
  /** Ngày sớm nhất có thể chọn */
  minDate?: Date;
  /** Ngày muộn nhất có thể chọn */
  maxDate?: Date;
  startYear?: number;
  endYear?: number;
}

export function DatePickerInput({
  value,
  onChange,
  disabled,
  placeholder = 'dd/mm/yyyy',
  className,
  minDate,
  maxDate,
  startYear = 1920,
  endYear = new Date().getFullYear(),
}: DatePickerInputProps) {
  const [open, setOpen] = React.useState(false);

  const selectedDate = React.useMemo(() => parseYMD(value ?? ''), [value]);
  const [month, setMonth] = React.useState<Date | undefined>(selectedDate);
  const [inputValue, setInputValue] = React.useState(
    formatDateDisplay(selectedDate),
  );

  React.useEffect(() => {
    setInputValue(formatDateDisplay(selectedDate));
    if (selectedDate) setMonth(selectedDate);
  }, [selectedDate]);

  return (
    <InputGroup className={className}>
      <InputGroupInput
        value={inputValue}
        placeholder={placeholder}
        disabled={disabled}
        onChange={(e) => {
          setInputValue(e.target.value);
          const parsed = parseYMD(e.target.value);
          if (parsed) {
            onChange?.(toYMD(parsed));
            setMonth(parsed);
          }
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            setOpen(true);
          }
        }}
      />
      <InputGroupAddon align='inline-end'>
        <Popover
          open={open}
          onOpenChange={setOpen}
        >
          <PopoverTrigger asChild>
            <InputGroupButton
              variant='ghost'
              size='icon-xs'
              aria-label='Chọn ngày'
              disabled={disabled}
            >
              <CalendarIcon />
            </InputGroupButton>
          </PopoverTrigger>
          <PopoverContent
            className='w-auto overflow-hidden p-0'
            align='end'
            alignOffset={-8}
            sideOffset={10}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              onPointerDown={(e) => e.stopPropagation()}
            >
              <Calendar
                mode='single'
                selected={selectedDate}
                month={month}
                onMonthChange={setMonth}
                onSelect={(date) => {
                  if (date) {
                    onChange?.(toYMD(date));
                  } else {
                    onChange?.('');
                  }
                  setOpen(false);
                }}
                disabled={[
                  ...(minDate ? [{ before: minDate }] : []),
                  ...(maxDate ? [{ after: maxDate }] : []),
                ]}
                captionLayout='dropdown'
                startMonth={minDate ?? new Date(startYear, 0)}
                endMonth={maxDate ?? new Date(endYear, 11)}
              />
            </div>
          </PopoverContent>
        </Popover>
      </InputGroupAddon>
    </InputGroup>
  );
}
