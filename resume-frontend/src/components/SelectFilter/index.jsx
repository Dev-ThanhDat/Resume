import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { memo, useCallback, useMemo } from 'react';

const SelectFilter = ({ value, onChange, options }) => {
  const defaultVal = useMemo(() => options[0]?.value || '', [options]);

  const selectedLabel = useMemo(
    () => options.find((opt) => opt.value === (value || defaultVal))?.label,
    [options, value, defaultVal],
  );

  const handleChange = useCallback(
    (val) => {
      onChange(val);
    },
    [onChange],
  );

  return (
    <Select value={value || defaultVal} onValueChange={handleChange}>
      <SelectTrigger className='capitalize'>
        <SelectValue>{selectedLabel}</SelectValue>
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value} className='capitalize text-[12px] cursor-pointer'>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

export default memo(SelectFilter);
