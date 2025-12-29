import SelectFilter from '@/components/SelectFilter';
import { Button } from '@/components/ui/button';
import { memo, useCallback, useMemo } from 'react';

const FilterTemplatePub = ({ filters, setFilters, resetFilters, levelOptions = [] }) => {
  const handleChange = useCallback(
    (key, value) => {
      setFilters((prev) => ({ ...prev, [key]: value }));
    },
    [setFilters],
  );

  const levelFilterOptions = useMemo(
    () => [
      { value: 'all', label: 'Tất cả' },
      ...levelOptions.map((lvl) => ({
        label: lvl.name,
        value: String(lvl.id),
      })),
    ],
    [levelOptions],
  );

  const freeFilterOptions = useMemo(
    () => [
      { value: 'all', label: 'Tất cả' },
      { value: 'true', label: 'Có' },
      { value: 'false', label: 'Không' },
    ],
    [],
  );

  const SelectField = ({ label, value, onChange, options }) => (
    <div className='flex flex-col w-full gap-1 md:w-auto'>
      <label className='text-[12px] font-semibold capitalize'>{label}:</label>
      <SelectFilter placeholder={label} options={options} value={value} onChange={onChange} />
    </div>
  );

  return (
    <div className='flex flex-wrap items-end gap-3 md:flex-nowrap'>
      <SelectField
        label='Lọc Cấp độ'
        value={filters.levelId}
        options={levelFilterOptions}
        onChange={(val) => handleChange('levelId', val)}
      />

      <SelectField
        label='Lọc miễn phí'
        value={filters.is_free}
        options={freeFilterOptions}
        onChange={(val) => handleChange('is_free', val)}
      />

      <Button variant='unFilter' className='w-full h-9' onClick={resetFilters}>
        Xóa bộ lọc
      </Button>
    </div>
  );
};

export default memo(FilterTemplatePub);
