'use client';

import { ComboboxField } from '@/components/ComboboxField';
import NumberInput from '@/components/NumberInput';
import SelectFilter from '@/components/SelectFilter';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Rating, RatingButton } from '@/components/ui/shadcn-io/rating';
import { Funnel } from 'lucide-react';
import { memo } from 'react';

const FilterTemplate = ({ filters, setFilters, resetFilters, levelOptions = [], categoryOptions = [] }) => {
  const handleChange = (key, value) => setFilters((prev) => ({ ...prev, [key]: value }));

  const renderNumberRange = (label, fromKey, toKey, placeholder = 'Lọc') => (
    <div className='flex flex-col gap-1'>
      <label className='text-[12px] font-semibold'>{label}:</label>
      <div className='flex flex-col gap-2 md:flex-row'>
        <NumberInput
          field={{ value: filters[fromKey], onChange: (val) => handleChange(fromKey, val) }}
          placeholder='Từ...'
        />
        <NumberInput
          field={{ value: filters[toKey], onChange: (val) => handleChange(toKey, val) }}
          placeholder='Đến...'
        />
      </div>
    </div>
  );

  const renderSelectFilter = (label, key, options) => (
    <div className='flex flex-col gap-1'>
      <label className='text-[12px] font-semibold capitalize'>{label}:</label>
      <SelectFilter
        placeholder={label}
        options={options}
        value={filters[key]}
        onChange={(val) => handleChange(key, val)}
      />
    </div>
  );

  return (
    <div className='flex flex-col gap-5 p-4 bg-white lg:justify-between lg:items-end lg:flex-row rounded-2xl'>
      <div className='flex flex-col flex-1 w-full gap-1'>
        <label className='text-[12px] font-semibold'>Tìm kiếm tên mẫu:</label>
        <div className='relative'>
          <Input
            value={filters.search_title}
            onChange={(e) => handleChange('search_title', e.target.value)}
            placeholder='Tìm theo tên mẫu...'
            className='w-full pr-8'
          />
          {filters.search_title && (
            <button
              type='button'
              onClick={() => handleChange('search_title', '')}
              className='absolute text-gray-400 transition-all -translate-y-1/2 right-3 top-1/2 hover:text-orange-f265'
            >
              ✕
            </button>
          )}
        </div>
      </div>

      <div className='flex flex-col items-end gap-5 md:flex-row'>
        <div className='flex flex-col w-full gap-1'>
          <label className='text-[12px] font-semibold'>Lọc danh mục:</label>
          <ComboboxField
            field={{ value: filters.categoryId, onChange: (val) => handleChange('categoryId', val) }}
            placeholder='Chọn danh mục'
            options={categoryOptions}
          />
        </div>

        <div className='flex flex-col w-full gap-1'>
          <label className='text-[12px] font-semibold'>Lọc cấp độ:</label>
          <ComboboxField
            field={{ value: filters.levelId, onChange: (val) => handleChange('levelId', val) }}
            placeholder='Chọn cấp độ'
            options={levelOptions}
          />
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button size='icon' className='shrink-0'>
              <Funnel size={15} />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align='end' className='w-64 p-4 space-y-4'>
            {renderNumberRange('Lọc điểm', 'point_from', 'point_to')}
            <hr className='border-dashed border-[1px]' />

            {renderNumberRange('Lọc tiền', 'direct_from', 'direct_to')}
            <hr className='border-dashed border-[1px]' />

            <div className='flex flex-col gap-1'>
              <label className='text-[12px] font-semibold'>Đánh giá:</label>
              <Rating value={filters.totalRating || 0} onValueChange={(value) => handleChange('totalRating', value)}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <RatingButton key={n} className='text-yellow-500' />
                ))}
              </Rating>
            </div>
            <hr className='border-dashed border-[1px]' />

            {renderSelectFilter('Lọc lượt bán', 'sort_sold', [
              { value: 'asc', label: 'Thấp đến cao' },
              { value: 'desc', label: 'Cao đến thấp' },
            ])}
            <hr className='border-dashed border-[1px]' />

            {renderSelectFilter('Lọc lượt thích', 'sort_total_likes', [
              { value: 'asc', label: 'Thấp đến cao' },
              { value: 'desc', label: 'Cao đến thấp' },
            ])}
            <hr className='border-dashed border-[1px]' />

            {renderSelectFilter('Lọc bị chặn', 'is_blocked', [
              { value: 'all', label: 'Tất cả' },
              { value: 'true', label: 'Đã chặn' },
              { value: 'false', label: 'Chưa chặn' },
            ])}
            <hr className='border-dashed border-[1px]' />

            {renderSelectFilter('Lọc bị xóa', 'is_deleted', [
              { value: 'all', label: 'Tất cả' },
              { value: 'true', label: 'Đã xóa' },
              { value: 'false', label: 'Chưa xóa' },
            ])}
            <hr className='border-dashed border-[1px]' />

            {renderSelectFilter('Lọc miễn phí', 'is_free', [
              { value: 'all', label: 'Tất cả' },
              { value: 'true', label: 'Có' },
              { value: 'false', label: 'Không' },
            ])}
          </DropdownMenuContent>
        </DropdownMenu>

        <Button variant='unFilter' className='w-full' onClick={resetFilters}>
          Xóa bộ lọc
        </Button>
      </div>
    </div>
  );
};

export default memo(FilterTemplate);
