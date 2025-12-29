'use client';

import { getAllCategoryByUser, getAllLevelByUser } from '@/apis/axios';
import CustomPagination from '@/components/CustomPagination';
import FilterTemplatePub from '@/components/public/Template/FilterTemplatePub';
import TemplateItemPub from '@/components/public/Template/TemplateItemPub';
import TemplateSkeletonPub from '@/components/Skeleton/TemplateSkeletonPub';
import { getTemplateListByUser } from '@/redux/actions/templateAction';
import { LayoutDashboard } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

const defaultFilters = {
  categoryId: '',
  levelId: '',
  is_free: '',
};

export default function TemplateListPage() {
  const dispatch = useDispatch();
  const { templateListByUser } = useSelector((state) => state.template);
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState(defaultFilters);
  const [loading, setLoading] = useState(false);
  const [categoryOptions, setCategoryOptions] = useState([]);
  const [levelOptions, setLevelOptions] = useState([]);
  const [activeCategory, setActiveCategory] = useState('all');

  const templates = templateListByUser?.templates ?? [];
  const pagination = templateListByUser?.pagination;

  /** Fetch templates */
  const fetchTemplateList = useCallback(() => {
    setLoading(true);
    dispatch(
      getTemplateListByUser({
        page,
        categoryId: filters.categoryId || undefined,
        levelId: filters.levelId || undefined,
        is_free: filters.is_free && filters.is_free !== 'all' ? filters.is_free : undefined,
      }),
    ).finally(() => setLoading(false));
  }, [dispatch, page, filters.categoryId, filters.levelId, filters.is_free]);

  useEffect(() => {
    fetchTemplateList();
  }, [fetchTemplateList]);

  /** Fetch categories + levels 1 lần */
  useEffect(() => {
    (async () => {
      const [cats, lvls] = await Promise.all([getAllCategoryByUser({ limit: 5 }), getAllLevelByUser()]);
      setCategoryOptions(cats.categories || []);
      setLevelOptions(lvls.levels || []);
    })();
  }, []);

  /** Reset filters */
  const resetFilters = useCallback(() => {
    setFilters(defaultFilters);
    setPage(1);
    setActiveCategory('all');
  }, []);

  const handleCategoryClick = useCallback((id) => {
    setActiveCategory(id);
    setFilters((prev) => {
      if (prev.categoryId === id) return prev; 
      return { ...prev, categoryId: id === 'all' ? '' : id };
    });
    setPage(1);
  }, []);

  /** Tối ưu class */
  const categoryClass = useCallback(
    (isActive) =>
      `flex items-center w-fit gap-2 px-3 py-1 font-semibold capitalize rounded-tr-lg rounded-bl-lg cursor-pointer border ${
        isActive
          ? 'bg-green-308e border-green-308e text-white'
          : 'bg-white border-gray-300 text-green-308e hover:bg-green-308e/20'
      }`,
    [],
  );

  const categoryList = useMemo(
    () => (
      <div className='flex flex-wrap items-center gap-3'>
        <div onClick={() => handleCategoryClick('all')} className={categoryClass(activeCategory === 'all')}>
          <LayoutDashboard size={15} />
          <span>Tất cả</span>
        </div>

        {categoryOptions?.map((item) => (
          <div
            key={item.id}
            onClick={() => handleCategoryClick(item.id)}
            className={categoryClass(activeCategory === item.id)}
          >
            <span>{item?.name}</span>
          </div>
        ))}
      </div>
    ),
    [categoryOptions, activeCategory, handleCategoryClick, categoryClass],
  );

  return (
    <div className='flex flex-col gap-5'>
      <div className='flex flex-col items-center justify-between gap-5 px-4 py-4 mt-5 bg-white md:py-2 md:flex-row'>
        {categoryList}

        <FilterTemplatePub
          filters={filters}
          setFilters={setFilters}
          levelOptions={levelOptions}
          resetFilters={resetFilters}
        />
      </div>

      <div className='flex flex-col flex-1 w-full h-full gap-5'>
        <div className='grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'>
          {loading ? (
            Array.from({ length: 8 }).map((_, i) => <TemplateSkeletonPub key={i} />)
          ) : templates.length > 0 ? (
            templates.map((item) => <TemplateItemPub key={item.id} data={item} />)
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
    </div>
  );
}
