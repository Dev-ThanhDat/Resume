'use client';

import { deleteLevel } from '@/apis/axios';
import FilterLevel from '@/components/Admin/Levels/FilterLevel';
import TableLevelList from '@/components/Admin/Levels/TablelevelList';
import CustomPagination from '@/components/CustomPagination';
import { useDebounce } from '@/hooks/useDebounce';
import { toastSuccess } from '@/hooks/useToast';
import { getLevelListByAdmin } from '@/redux/actions/levelAction';
import { useCallback, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

const LevelsList = () => {
  const dispatch = useDispatch();
  const { levelListByAdmin } = useSelector((state) => state.level);

  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({
    name: '',
    blocked: '',
    position: '',
    totalTemplate: '',
  });
  const [loading, setLoading] = useState(false);

  const debouncedName = useDebounce(filters.name);

  const getFilterValue = useCallback((value) => (value && value !== 'all' ? value : undefined), []);

  const fetchLevelList = useCallback(() => {
    setLoading(true);
    dispatch(
      getLevelListByAdmin({
        page,
        search_level: debouncedName || undefined,
        is_blocked: getFilterValue(filters.blocked),
        sort_position: getFilterValue(filters.position),
        sort_total_templates: getFilterValue(filters.totalTemplate),
      }),
    ).finally(() => setLoading(false));
  }, [dispatch, page, debouncedName, filters, getFilterValue]);

  useEffect(() => {
    fetchLevelList();
  }, [fetchLevelList]);

  const resetFilters = useCallback(() => {
    setFilters({
      name: '',
      blocked: '',
      position: '',
      totalTemplate: '',
    });
    setPage(1);
  }, []);

  const deleteALevel = useCallback(
    async (levelId) => {
      const response = await deleteLevel(levelId);
      if (response.success) {
        toastSuccess(response.message);
        fetchLevelList();
      }
    },
    [fetchLevelList],
  );

  return (
    <section className='flex flex-col gap-5'>
      <FilterLevel filters={filters} setFilters={setFilters} resetFilters={resetFilters} />

      <TableLevelList levels={levelListByAdmin?.levels} clickDelete={deleteALevel} />

      {!loading && (
        <CustomPagination
          totalPages={levelListByAdmin?.pagination?.totalPages ?? 1}
          currentPage={levelListByAdmin?.pagination?.currentPage ?? 1}
          onPageChange={setPage}
        />
      )}
    </section>
  );
};

export default LevelsList;
