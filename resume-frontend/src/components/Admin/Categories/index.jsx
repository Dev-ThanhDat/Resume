'use client';

import { deleteCategory } from '@/apis/axios';
import FilterCategory from '@/components/Admin/Categories/FilterCategory';
import TableCategoryList from '@/components/Admin/Categories/TableCategoryList';
import CustomPagination from '@/components/CustomPagination';
import { useDebounce } from '@/hooks/useDebounce';
import { toastSuccess } from '@/hooks/useToast';
import { getCategoryListByAdmin } from '@/redux/actions/categoryAction';
import { useCallback, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

const CategoriesList = () => {
  const dispatch = useDispatch();
  const { categoryListByAdmin } = useSelector((state) => state.category);

  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({
    name: '',
    blocked: '',
    position: '',
    totalTemplate: '',
  });
  const [loading, setLoading] = useState(false);

  const debouncedNameCategory = useDebounce(filters.name);

  const getFilterValue = (value) => (value && value !== 'all' ? value : undefined);

  const fetchCategoryList = useCallback(() => {
    setLoading(true);
    dispatch(
      getCategoryListByAdmin({
        page,
        search_category: debouncedNameCategory || undefined,
        is_blocked: getFilterValue(filters.blocked),
        sort_position: getFilterValue(filters.position),
        sort_total_templates: getFilterValue(filters.totalTemplate),
      }),
    ).finally(() => setLoading(false));
  }, [dispatch, page, debouncedNameCategory, filters.blocked, filters.position, filters.totalTemplate]);

  useEffect(() => {
    fetchCategoryList();
  }, [fetchCategoryList]);

  const resetFilters = useCallback(() => {
    setFilters({
      name: '',
      blocked: '',
      position: '',
      totalTemplate: '',
    });
    setPage(1);
  }, []);

  const deleteACategory = useCallback(
    async (categoryId) => {
      const response = await deleteCategory(categoryId);
      if (response.success) {
        toastSuccess(response.message);
        fetchCategoryList();
      }
    },
    [fetchCategoryList],
  );

  return (
    <section className='flex flex-col gap-5'>
      <FilterCategory filters={filters} setFilters={setFilters} resetFilters={resetFilters} />

      <TableCategoryList categories={categoryListByAdmin?.categories} clickDelete={deleteACategory} />

      {!loading && (
        <CustomPagination
          totalPages={categoryListByAdmin?.pagination?.totalPages ?? 1}
          currentPage={categoryListByAdmin?.pagination?.currentPage ?? 1}
          onPageChange={setPage}
        />
      )}
    </section>
  );
};

export default CategoriesList;
