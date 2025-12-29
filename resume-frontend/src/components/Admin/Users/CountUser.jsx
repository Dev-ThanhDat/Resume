import { formatCurrencyVND } from '@/utils/formatCurrencyVND';
import { memo, useMemo } from 'react';

const CountUser = ({ count, label, point = false }) => {
  const displayValue = useMemo(() => {
    return point ? formatCurrencyVND(count, false) : count || 0;
  }, [count, point]);

  return (
    <div className='flex flex-col text-[10px] lg:text-[12px] capitalize items-center gap-1'>
      <span className='text-green-308e'>{displayValue}</span>
      <span className='truncate'>{label}</span>
    </div>
  );
};

export default memo(CountUser);
