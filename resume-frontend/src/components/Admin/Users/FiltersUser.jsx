'use client';

import CreateUserDialog from '@/components/Admin/Users/CreateUserDialog';
import ForgotPassworDialog from '@/components/Admin/Users/ForgotPassworDialog';
import SelectFilter from '@/components/SelectFilter';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Funnel } from 'lucide-react';
import { memo } from 'react';

const FiltersUser = ({ filters, setFilters, resetFilters }) => {
  const handleChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className='flex flex-col justify-between gap-5 p-4 bg-white md:items-end md:flex-row rounded-2xl'>
      <div className='flex flex-col flex-1 gap-1'>
        <label className='text-[12px] font-semibold capitalize'>Tìm kiếm email:</label>
        <div className='relative'>
          <Input
            type='text'
            placeholder='Tìm theo email người dùng...'
            value={filters.email}
            onChange={(e) => handleChange('email', e.target.value)}
            className='w-full pr-8'
          />
          {filters.email && (
            <button
              type='button'
              onClick={() => handleChange('email', '')}
              className='absolute text-gray-400 transition-all -translate-y-1/2 right-3 top-1/2 hover:text-orange-f265'
            >
              ✕
            </button>
          )}
        </div>
      </div>

      <div className='flex items-center gap-5'>
        <CreateUserDialog />
        <ForgotPassworDialog />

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
                  placeholder='Lọc theo trạng thái chặn'
                  options={[
                    { value: 'all', label: 'Tất cả' },
                    { value: 'true', label: 'Đã chặn' },
                    { value: 'false', label: 'Chưa chặn' },
                  ]}
                />
              </div>

              <div className='flex flex-col gap-1'>
                <label className='text-[12px] font-semibold capitalize'>Lọc bị xóa:</label>
                <SelectFilter
                  value={filters.deleted}
                  onChange={(val) => handleChange('deleted', val)}
                  placeholder='Lọc theo trạng thái xóa'
                  options={[
                    { value: 'all', label: 'Tất cả' },
                    { value: 'true', label: 'Đã xóa' },
                    { value: 'false', label: 'Chưa xóa' },
                  ]}
                />
              </div>

              <div className='flex flex-col gap-1'>
                <label className='text-[12px] font-semibold capitalize'>Lọc điểm hiện có:</label>
                <SelectFilter
                  value={filters.coinSort}
                  onChange={(val) => handleChange('coinSort', val)}
                  placeholder='Lọc theo số điểm'
                  options={[
                    { value: 'all', label: 'Mặc định' },
                    { value: 'asc', label: 'Tăng dần' },
                    { value: 'desc', label: 'Giảm dần' },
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

export default memo(FiltersUser);
