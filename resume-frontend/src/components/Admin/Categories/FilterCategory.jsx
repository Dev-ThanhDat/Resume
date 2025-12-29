import CreateCategoryDialog from '@/components/Admin/Categories/CreateCategoryDialog';
import SelectFilter from '@/components/SelectFilter';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Funnel } from 'lucide-react';
import { memo } from 'react';

const FilterCategory = ({ filters, setFilters, resetFilters }) => {
  const handleChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className='flex flex-col justify-between gap-5 p-4 bg-white md:items-end md:flex-row rounded-2xl'>
      <div className='flex flex-col flex-1 gap-1'>
        <label className='text-[12px] font-semibold capitalize'>Tìm kiếm danh mục:</label>
        <div className='relative'>
          <Input
            type='text'
            placeholder='Tìm danh mục...'
            value={filters.name}
            onChange={(e) => handleChange('name', e.target.value)}
            className='w-full pr-8'
          />
          {filters.name && (
            <button
              type='button'
              onClick={() => handleChange('name', '')}
              className='absolute text-gray-400 transition-all -translate-y-1/2 right-3 top-1/2 hover:text-orange-f265'
            >
              ✕
            </button>
          )}
        </div>
      </div>

      <div className='flex items-center gap-5'>
        <CreateCategoryDialog />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button size='icon'>
              <Funnel size={15} />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align='end' className='w-64 p-4 space-y-4'>
            <div className='space-y-3'>
              <div className='flex flex-col gap-1'>
                <label className='text-[12px] font-semibold capitalize'>Lọc bị chặn:</label>
                <SelectFilter
                  value={filters.blocked}
                  onChange={(val) => handleChange('blocked', val)}
                  placeholder='Lọc trạng thái chặn'
                  options={[
                    { value: 'all', label: 'Tất cả' },
                    { value: 'true', label: 'Đã chặn' },
                    { value: 'false', label: 'Chưa chặn' },
                  ]}
                />
              </div>

              <div className='flex flex-col gap-1'>
                <label className='text-[12px] font-semibold capitalize'>Lọc vị trí:</label>
                <SelectFilter
                  value={filters.position}
                  onChange={(val) => handleChange('position', val)}
                  placeholder='Lọc trạng thái vị trí'
                  options={[
                    { value: 'asc', label: 'Nhỏ đến lớn' },
                    { value: 'desc', label: 'Lớn đến nhỏ' },
                  ]}
                />
              </div>

              <div className='flex flex-col gap-1'>
                <label className='text-[12px] font-semibold capitalize'>Lọc số mẫu đã tạo:</label>
                <SelectFilter
                  value={filters.totalTemplate}
                  onChange={(val) => handleChange('totalTemplate', val)}
                  placeholder='Lọc trạng thái mẫu đã tạo'
                  options={[
                    { value: 'asc', label: 'Thấp đến cao' },
                    { value: 'desc', label: 'Cao đến thâp' },
                  ]}
                />
              </div>

              <hr className='border-dashed border-[1px]' />

              <Button variant='unFilter' onClick={resetFilters} className='w-full'>
                Xóa bộ lọc
              </Button>
            </div>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
};

export default memo(FilterCategory);
