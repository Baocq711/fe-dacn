'use client';

import * as React from 'react';
import { getCountries, getCountryCallingCode } from 'react-phone-number-input';
import type { Country, Value } from 'react-phone-number-input';
import { AsYouType, parsePhoneNumberFromString } from 'libphonenumber-js';
import flags from 'react-phone-number-input/flags';
import en from 'react-phone-number-input/locale/en';

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { CheckIcon, ChevronsUpDown } from 'lucide-react';

interface PhoneInputProps {
  value?: Value;
  onChange?: (value: Value | undefined) => void;
  defaultCountry?: Country;
  disabled?: boolean;
  placeholder?: string;
  className?: string;
  /** className cho CommandList (dropdown danh sách quốc gia) */
  listClassName?: string;
}

const countries = getCountries();

function CountryFlag({
  country,
  className,
}: {
  country: Country;
  className?: string;
}) {
  const Flag = flags[country];
  if (!Flag)
    return (
      <span
        className={cn(
          'bg-foreground/20 flex h-4 w-6 overflow-hidden rounded-sm',
          className,
        )}
      />
    );
  return (
    <span className={cn('flex h-4 w-6 overflow-hidden rounded-sm', className)}>
      <Flag title={en[country] ?? country} />
    </span>
  );
}

const PhoneInput = React.forwardRef<HTMLInputElement, PhoneInputProps>(
  (
    {
      value,
      onChange,
      defaultCountry = 'VN',
      disabled,
      placeholder = '901 234 567',
      className,
      listClassName,
    },
    ref,
  ) => {
    const [country, setCountry] = React.useState<Country>(defaultCountry);
    const [open, setOpen] = React.useState(false);
    const [isFocused, setIsFocused] = React.useState(false);
    const [inputValue, setInputValue] = React.useState('');
    const normalizedValue = value || undefined;
    const displayValue = React.useMemo(() => {
      if (!normalizedValue) return '';

      const phoneNumber = parsePhoneNumberFromString(normalizedValue);
      if (!phoneNumber) return normalizedValue;

      return phoneNumber.country === country
        ? phoneNumber.formatNational()
        : phoneNumber.formatInternational();
    }, [country, normalizedValue]);

    React.useEffect(() => {
      if (!isFocused && inputValue !== displayValue) {
        setInputValue(displayValue);
      }
    }, [displayValue, inputValue, isFocused]);

    const handleValueChange = React.useCallback(
      (nextValue: string | undefined) => {
        if (nextValue !== normalizedValue) {
          onChange?.(nextValue as Value | undefined);
        }
      },
      [normalizedValue, onChange],
    );
    const handleInputChange = React.useCallback(
      (event: React.ChangeEvent<HTMLInputElement>) => {
        const nextInputValue = event.target.value;
        setInputValue(nextInputValue);

        if (!nextInputValue.trim()) {
          handleValueChange(undefined);
          return;
        }

        const formatter = new AsYouType(country);
        formatter.input(nextInputValue);
        handleValueChange(formatter.getNumberValue());
      },
      [country, handleValueChange],
    );

    return (
      <div className={cn('flex', className)}>
        <Popover
          open={open}
          onOpenChange={setOpen}
          modal
        >
          <PopoverTrigger asChild>
            <Button
              type='button'
              variant='outline'
              role='combobox'
              aria-expanded={open}
              disabled={disabled}
              className='flex h-9 items-center gap-1 rounded-r-none border-r-0 px-2'
            >
              <CountryFlag
                country={country}
                className='h-4 w-6'
              />
              <span className='text-muted-foreground text-xs'>
                +{getCountryCallingCode(country)}
              </span>
              <ChevronsUpDown className='ml-0.5 size-3 opacity-50' />
            </Button>
          </PopoverTrigger>
          <PopoverContent
            className='z-52 w-75 p-0'
            align='start'
          >
            <Command>
              <CommandInput placeholder='Tìm quốc gia...' />
              <CommandList className={listClassName}>
                <CommandEmpty>Không tìm thấy.</CommandEmpty>
                <CommandGroup>
                  {countries.map((c) => {
                    const label = en[c] ?? c;
                    const code = getCountryCallingCode(c);
                    return (
                      <CommandItem
                        key={c}
                        value={`${label} +${code}`}
                        onSelect={() => {
                          setCountry(c);
                          setOpen(false);
                        }}
                      >
                        <CountryFlag
                          country={c}
                          className='mr-2 h-4 w-6'
                        />
                        <span className='flex-1 truncate text-sm'>{label}</span>
                        <span className='text-muted-foreground text-xs'>
                          +{code}
                        </span>
                        {c === country && <CheckIcon className='ml-2 size-4' />}
                      </CommandItem>
                    );
                  })}
                </CommandGroup>
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>

        <Input
          ref={ref}
          type='tel'
          autoComplete='tel'
          value={inputValue}
          onChange={handleInputChange}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          disabled={disabled}
          placeholder={placeholder}
          className='rounded-l-none'
        />
      </div>
    );
  },
);
PhoneInput.displayName = 'PhoneInput';

export { PhoneInput, CountryFlag };
export type { PhoneInputProps };
