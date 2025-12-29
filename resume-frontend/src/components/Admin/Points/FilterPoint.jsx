import AddPointDialog from '@/components/Admin/Points/AddPointDialog';
import SelectFilter from '@/components/SelectFilter';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Funnel } from 'lucide-react';
import { memo } from 'react';

const FilterPoint = ({ filters, setFilters }) => {
  const updateField = (field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className='flex flex-col justify-between gap-5 p-4 bg-white md:items-end md:flex-row rounded-2xl'>
      <div className='flex flex-col flex-1 gap-1'>
        <label className='text-[12px] font-semibold capitalize'>Tìm kiếm email:</label>
        <div className='relative'>
          <Input
            type='text'
            placeholder='Tìm email...'
            value={filters.email}
            onChange={(e) => updateField('email', e.target.value)}
            className='w-full pr-8'
          />
          {filters.email && (
            <button
              type='button'
              onClick={() => updateField('email', '')}
              className='absolute text-gray-400 transition-all -translate-y-1/2 right-3 top-1/2 hover:text-orange-f265'
            >
              ✕
            </button>
          )}
        </div>
      </div>

      <div className='flex items-center gap-5'>
        <AddPointDialog />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button size='icon'>
              <Funnel size={15} />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align='end' className='p-4 space-y-4 '>
            <div className='space-y-3'>
              <div className='flex flex-col gap-1'>
                <label className='text-[12px] font-semibold capitalize'>Lọc điểm cộng:</label>
                <div className='flex flex-col gap-2'>
                  <Input
                    value={filters.amountFrom}
                    onChange={(e) => updateField('amountFrom', e.target.value)}
                    placeholder='Từ..'
                    min={0}
                    type='number'
                    className='w-full pr-8'
                  />
                  <Input
                    value={filters.amountTo}
                    onChange={(e) => updateField('amountTo', e.target.value)}
                    placeholder='Đến..'
                    min={0}
                    type='number'
                    className='w-full pr-8'
                  />
                </div>
              </div>

              <div className='flex flex-col gap-1'>
                <label className='text-[12px] font-semibold capitalize'>Lọc loại giao dịch:</label>
                <SelectFilter
                  value={filters.type}
                  onChange={(value) => updateField('type', value)}
                  placeholder='Chọn loại'
                  options={[
                    { value: 'all', label: 'Tất cả' },
                    { value: 'topup_bonus', label: 'Tặng' },
                    { value: 'admin_give', label: 'Cộng' },
                    { value: 'admin_adjust', label: 'Điều chỉnh' },
                  ]}
                />
              </div>

              <div className='flex flex-col gap-1'>
                <label className='text-[12px] font-semibold capitalize'>Lọc ngày tạo:</label>
                <Calendar
                  mode='single'
                  selected={filters.exactDate}
                  onSelect={(date) => updateField('exactDate', date)}
                  className='border rounded-lg shadow-sm '
                />
              </div>

              <hr className='border-dashed border-[1px]' />

              <Button
                variant='unFilter'
                onClick={() =>
                  setFilters({
                    email: '',
                    type: '',
                    exactDate: '',
                    amountFrom: '',
                    amountTo: '',
                  })
                }
                className='w-full'
              >
                Xóa bộ lọc
              </Button>
            </div>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
};

export default memo(FilterPoint);
