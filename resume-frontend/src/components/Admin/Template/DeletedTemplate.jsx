'use client';

import { getAllCategoryByUser, getAllLevelByUser, permanentlyDeleteTemplate } from '@/apis/axios';
import TemplateItemDeleted from '@/components/Admin/Template/TemplateItemDeleted';
import { ComboboxField } from '@/components/ComboboxField';
import CustomPagination from '@/components/CustomPagination';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useDebounce } from '@/hooks/useDebounce';
import { toastSuccess } from '@/hooks/useToast';
import { getTemplateListByAdmin } from '@/redux/actions/templateAction';
import { memo, useCallback, useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

const DeletedTemplate = () => {
  const dispatch = useDispatch();
  const { templateListByAdmin } = useSelector((state) => state.template);

  const [page, setPage] = useState(1);
  const [searchTitle, setSearchTitle] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [levelId, setLevelId] = useState('');
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState([]);
  const [levels, setLevels] = useState([]);

  const debouncedTitle = useDebounce(searchTitle);

  useEffect(() => {
    (async () => {
      const [cats, lvls] = await Promise.all([getAllCategoryByUser(), getAllLevelByUser()]);
      setCategories(cats.categories);
      setLevels(lvls.levels);
    })();
  }, []);

  const categoryOptions = useMemo(() => categories.map((c) => ({ value: c.id, label: c.name })), [categories]);

  const levelOptions = useMemo(() => levels.map((l) => ({ value: l.id, label: l.name })), [levels]);

  const fetchDeletedTemplate = useCallback(async () => {
    setLoading(true);
    try {
      dispatch(
        getTemplateListByAdmin({
          page,
          search_title: debouncedTitle || undefined,
          categoryId: categoryId || undefined,
          levelId: levelId || undefined,
          is_deleted: true,
        }),
      );
    } finally {
      setLoading(false);
    }
  }, [dispatch, page, debouncedTitle, categoryId, levelId]);

  useEffect(() => {
    fetchDeletedTemplate();
  }, [fetchDeletedTemplate]);

  const handleDelete = useCallback(
    async (templateId) => {
      const response = await permanentlyDeleteTemplate(templateId);
      if (response.success) {
        toastSuccess(response.message);
        fetchDeletedTemplate();
      }
    },
    [fetchDeletedTemplate],
  );

  const resetFilters = useCallback(() => {
    setSearchTitle('');
    setCategoryId('');
    setLevelId('');
    setPage(1);
  }, []);

  return (
    <section className='flex flex-col gap-5'>
      <div className='flex flex-col gap-5 p-4 bg-white lg:justify-between lg:items-end lg:flex-row rounded-2xl'>
        <div className='flex flex-col flex-1 w-full gap-1'>
          <label className='text-[12px] font-semibold'>Tìm kiếm tên mẫu:</label>
          <div className='relative'>
            <Input
              value={searchTitle}
              onChange={(e) => setSearchTitle(e.target.value)}
              placeholder='Tìm theo tên mẫu...'
              className='w-full pr-8'
            />
            {searchTitle && (
              <button
                type='button'
                onClick={() => setSearchTitle('')}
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
              field={{ value: categoryId, onChange: setCategoryId }}
              placeholder='Chọn danh mục'
              options={categoryOptions}
            />
          </div>

          <div className='flex flex-col w-full gap-1'>
            <label className='text-[12px] font-semibold'>Lọc cấp độ:</label>
            <ComboboxField
              field={{ value: levelId, onChange: setLevelId }}
              placeholder='Chọn cấp độ'
              options={levelOptions}
            />
          </div>

          <Button variant='unFilter' className='w-full' onClick={resetFilters}>
            Xóa bộ lọc
          </Button>
        </div>
      </div>

      <div className='flex flex-col flex-1 w-full h-full gap-5'>
        <div className='grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'>
          {templateListByAdmin?.templates?.length > 0 ? (
            templateListByAdmin.templates.map((item) => (
              <TemplateItemDeleted key={item.id} data={item} clickDelete={handleDelete} />
            ))
          ) : (
            <div className='font-semibold text-center capitalize text-black-2828 col-span-full'>
              Không tìm thấy mẫu nào
            </div>
          )}
        </div>

        {!loading && (
          <CustomPagination
            totalPages={templateListByAdmin?.pagination?.totalPages ?? 1}
            currentPage={templateListByAdmin?.pagination?.currentPage ?? 1}
            onPageChange={setPage}
          />
        )}
      </div>
    </section>
  );
};

export default memo(DeletedTemplate);
