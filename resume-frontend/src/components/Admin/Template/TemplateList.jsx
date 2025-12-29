'use client';

import { blockTemplate, getAllCategoryByUser, getAllLevelByUser, softDeleteTemplate } from '@/apis/axios';
import FilterTemplate from '@/components/Admin/Template/FilterTemplate';
import TemplateItem from '@/components/Admin/Template/TemplateItem';
import CustomPagination from '@/components/CustomPagination';
import { useDebounce } from '@/hooks/useDebounce';
import { toastSuccess } from '@/hooks/useToast';
import { getTemplateListByAdmin } from '@/redux/actions/templateAction';
import { useCallback, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

const defaultFilters = {
  search_title: '',
  categoryId: '',
  levelId: '',
  is_free: '',
  point_from: '',
  point_to: '',
  direct_from: '',
  direct_to: '',
  totalRating: '',
  sort_sold: '',
  sort_total_likes: '',
  is_blocked: '',
  is_deleted: '',
  sort_point: '',
  sort_direct: '',
  sort_view_count: '',
};

const TemplateList = () => {
  const dispatch = useDispatch();
  const { templateListByAdmin } = useSelector((state) => state.template);

  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState(defaultFilters);
  const [loading, setLoading] = useState(false);
  const [categoryOptions, setCategoryOptions] = useState([]);
  const [levelOptions, setLevelOptions] = useState([]);

  const debouncedTitle = useDebounce(filters.search_title);

  const fetchTemplateList = useCallback(() => {
    setLoading(true);
    dispatch(
      getTemplateListByAdmin({
        page,
        search_title: debouncedTitle || undefined,
        categoryId: filters.categoryId || undefined,
        levelId: filters.levelId || undefined,
        is_free: filters.is_free !== 'all' ? filters.is_free : undefined,
        point_from: filters.point_from || undefined,
        point_to: filters.point_to || undefined,
        direct_from: filters.direct_from || undefined,
        direct_to: filters.direct_to || undefined,
        totalRating: filters.totalRating || undefined,
        sort_sold: filters.sort_sold || undefined,
        sort_total_likes: filters.sort_total_likes || undefined,
        is_blocked: filters.is_blocked !== 'all' ? filters.is_blocked : undefined,
        is_deleted: filters.is_deleted !== 'all' ? filters.is_deleted : undefined,
      }),
    ).finally(() => setLoading(false));
  }, [dispatch, page, debouncedTitle, filters]);

  useEffect(() => {
    fetchTemplateList();
  }, [fetchTemplateList]);

  useEffect(() => {
    (async () => {
      try {
        const [cats, lvls] = await Promise.all([getAllCategoryByUser(), getAllLevelByUser()]);
        setCategoryOptions(cats.categories.map((c) => ({ value: c.id, label: c.name })));
        setLevelOptions(lvls.levels.map((l) => ({ value: l.id, label: l.name })));
      } catch (err) {
        console.error('Fetch options failed:', err);
      }
    })();
  }, []);

  const patchBlockTemplate = useCallback(
    async (templateId) => {
      const res = await blockTemplate(templateId);
      if (res.success) {
        toastSuccess(res.message);
        fetchTemplateList();
      }
    },
    [fetchTemplateList],
  );

  const patchSoftDeletedTemplate = useCallback(
    async (templateId) => {
      const res = await softDeleteTemplate(templateId);
      if (res.success) {
        toastSuccess(res.message);
        fetchTemplateList();
      }
    },
    [fetchTemplateList],
  );

  const resetFilters = useCallback(() => {
    setFilters(defaultFilters);
    setPage(1);
  }, []);

  const templates = templateListByAdmin?.templates ?? [];
  const pagination = templateListByAdmin?.pagination;

  return (
    <section className='flex flex-col gap-5'>
      <FilterTemplate
        filters={filters}
        setFilters={setFilters}
        resetFilters={resetFilters}
        categoryOptions={categoryOptions}
        levelOptions={levelOptions}
      />

      <div className='flex flex-col flex-1 w-full h-full gap-5'>
        <div className='grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'>
          {loading ? (
            <div className='text-center col-span-full'>Đang tải...</div>
          ) : templates.length > 0 ? (
            templates.map((item) => (
              <TemplateItem
                key={item.id}
                data={item}
                clickBlock={patchBlockTemplate}
                clickDelete={patchSoftDeletedTemplate}
              />
            ))
          ) : (
            <div className='font-semibold text-center capitalize text-black-2828 col-span-full'>
              Không tìm thấy mẫu nào
            </div>
          )}
        </div>

        {!loading && pagination && (
          <CustomPagination
            totalPages={pagination.totalPages ?? 1}
            currentPage={pagination.currentPage ?? 1}
            onPageChange={setPage}
          />
        )}
      </div>
    </section>
  );
};

export default TemplateList;
