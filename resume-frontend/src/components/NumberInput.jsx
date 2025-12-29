import { Input } from '@/components/ui/input';

const NumberInput = ({ field, placeholder }) => (
  <Input
    type='text'
    inputMode='numeric'
    placeholder={placeholder}
    value={field.value ? new Intl.NumberFormat('vi-VN').format(field.value) : ''}
    onChange={(e) => {
      const rawValue = e.target.value.replace(/\./g, '');
      const number = rawValue === '' ? '' : Number(rawValue);
      field.onChange(isNaN(number) ? '' : number);
    }}
  />
);

export default NumberInput;
