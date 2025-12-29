'use client';

import { Button } from '@/components/ui/button';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { Check, ChevronsUpDown } from 'lucide-react';
import { useState } from 'react';

export const ComboboxField = ({ field, placeholder, options = [] }) => {
  const [open, setOpen] = useState(false);

  const selected = field ? options.find((opt) => String(opt.value) === String(field.value)) : null;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant='outline'
          role='combobox'
          aria-expanded={open}
          className=' w-full min-w-[150px] justify-between font-normal text-[12px] '
        >
          {selected ? selected.label : placeholder}
          <ChevronsUpDown className='opacity-50' size={16} />
        </Button>
      </PopoverTrigger>
      <PopoverContent className='w-[200px] p-0'>
        <Command>
          <CommandInput placeholder={`Tìm kiếm...`} className='h-9' />
          <CommandList>
            <CommandEmpty>Không tìm thấy.</CommandEmpty>
            <CommandGroup>
              {options.map((opt) => (
                <CommandItem
                  key={opt.value}
                  value={opt.label}
                  onSelect={() => {
                    field?.onChange(opt.value);
                    setOpen(false);
                  }}
                >
                  {opt.label}
                  <Check className={cn('ml-auto ', field?.value === opt.value ? 'opacity-100' : 'opacity-0')} />
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};
