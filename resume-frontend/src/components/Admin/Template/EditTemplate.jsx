'use client';

import { getAllCategoryByUser, getAllLevelByUser, getTemplateById, updateTemplate } from '@/apis/axios';
import { ComboboxField } from '@/components/ComboboxField';
import NumberInput from '@/components/NumberInput';
import SelectField from '@/components/SelectField';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import UploadImageField from '@/components/UploadImageField';
import { toastSuccess } from '@/hooks/useToast';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { memo, useCallback, useEffect, useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';

export const formSchema = z.object({
  title: z.string().min(3).max(100).trim(),
  preview_url: z
    .union([z.instanceof(File), z.string().nullable()])
    .refine((file) => file !== null, { message: 'Vui lòng tải lên hình ảnh xem trước' })
    .refine(
      (file) =>
        file === null ||
        typeof file === 'string' ||
        ['image/jpeg', 'image/png', 'image/webp', 'image/jpg', 'image/gif'].includes(file.type),
      { message: 'Chỉ cho phép JPG, PNG, GIF, WEBP' },
    )
    .refine((file) => file === null || typeof file === 'string' || file.size <= 2 * 1024 * 1024, {
      message: 'Kích thước ảnh tối đa là 2MB',
    }),
  point_price: z.preprocess((val) => (val === '' || val === null ? undefined : Number(val)), z.number()),
  direct_price: z.preprocess((val) => (val === '' || val === null ? undefined : Number(val)), z.number()),
  is_free: z.enum(['true', 'false']),
  template_code: z.string(),
  categoryId: z.preprocess((val) => (val === '' || val === null ? undefined : Number(val)), z.number()),
  levelId: z.preprocess((val) => (val === '' || val === null ? undefined : Number(val)), z.number()),
});

const defaultValues = {
  title: '',
  preview_url: null,
  point_price: null,
  direct_price: null,
  categoryId: null,
  levelId: null,
  is_free: 'false',
  template_code: '',
};

const EditTemplate = ({ templateId }) => {
  const router = useRouter();
  const [categoryOptions, setCategoryOptions] = useState([]);
  const [levelOptions, setLevelOptions] = useState([]);

  const form = useForm({ resolver: zodResolver(formSchema), defaultValues });
  const {
    handleSubmit,
    control,
    reset,
    formState: { isSubmitting, errors },
  } = form;

  const categoryOptionsMemo = useMemo(
    () => categoryOptions.map((c) => ({ value: c.id, label: c.name })),
    [categoryOptions],
  );
  const levelOptionsMemo = useMemo(() => levelOptions.map((l) => ({ value: l.id, label: l.name })), [levelOptions]);

  const fetchData = useCallback(async () => {
    if (!templateId) return;

    const [cats, lvls, templateRes] = await Promise.all([
      getAllCategoryByUser(),
      getAllLevelByUser(),
      getTemplateById(templateId),
    ]);

    setCategoryOptions(cats.categories ?? []);
    setLevelOptions(lvls.levels ?? []);

    const t = templateRes?.template;
    if (t) {
      reset({
        title: t.title,
        preview_url: `${process.env.NEXT_PUBLIC_API_ENDPOINT}/uploads/${t.preview_url}`,
        point_price: t.point_price,
        direct_price: t.direct_price,
        is_free: t.is_free ? 'true' : 'false',
        template_code: t.template_code,
        categoryId: t.category?.id ?? null,
        levelId: t.level?.id ?? null,
      });
    }
  }, [templateId, reset]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const onSubmit = useCallback(
    async (data) => {
      const formData = new FormData();

      Object.entries(data).forEach(([key, value]) => {
        if (value === null || value === undefined) return;

        if (key === 'preview_url') {
          if (value instanceof File) formData.append(key, value);
        } else if (key === 'is_free') {
          formData.append(key, value === 'true' ? 'true' : 'false');
        } else {
          formData.append(key, typeof value === 'number' ? value.toString() : value);
        }
      });

      const res = await updateTemplate(templateId, formData);
      if (res.success) {
        toastSuccess(res.message);
        router.push('/quan-tri/mau-resume');
      }
    },
    [router, templateId],
  );

  return (
    <Form {...form}>
      <form onSubmit={handleSubmit(onSubmit)} className='flex flex-col items-start gap-5 xl:flex-row'>
        <div className='bg-white xl:max-w-[416px] w-full p-5 rounded-2xl'>
          <Controller
            name='preview_url'
            control={control}
            render={({ field }) => <UploadImageField field={field} error={errors.preview_url} />}
          />
        </div>

        <div className='flex-1 w-full p-5 bg-white rounded-2xl'>
          <FormField
            control={control}
            name='title'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Tên:</FormLabel>
                <FormControl>
                  <Input placeholder='Vui lòng nhập tên...' {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={control}
            name='template_code'
            render={({ field }) => (
              <FormItem className='my-5'>
                <FormLabel>Mã:</FormLabel>
                <FormControl>
                  <Input placeholder='Vui lòng nhập mã...' {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={control}
            name='point_price'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Điểm:</FormLabel>
                <FormControl>
                  <NumberInput field={field} placeholder='Nhập điểm...' />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={control}
            name='direct_price'
            render={({ field }) => (
              <FormItem className='my-5'>
                <FormLabel>Tiền chuyển khoản:</FormLabel>
                <FormControl>
                  <NumberInput field={field} placeholder='Nhập tiền...' />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className='flex flex-col items-start w-full gap-5 mb-5 lg:flex-row'>
            <FormField
              control={control}
              name='categoryId'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Danh mục:</FormLabel>
                  <FormControl>
                    <ComboboxField field={field} placeholder='Chọn danh mục' options={categoryOptionsMemo} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={control}
              name='levelId'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Cấp độ:</FormLabel>
                  <FormControl>
                    <ComboboxField field={field} placeholder='Chọn cấp độ' options={levelOptionsMemo} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={control}
              name='is_free'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Miễn phí:</FormLabel>
                  <FormControl>
                    <SelectField
                      field={field}
                      placeholder='Chọn miễn phí không'
                      options={[
                        { value: 'false', label: 'Không' },
                        { value: 'true', label: 'Có' },
                      ]}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <Button disabled={isSubmitting} type='submit' className='mt-5' variant='auth'>
            {isSubmitting ? (
              <div className='w-[20px] h-[20px] border-2 border-white rounded-full animate-spin border-t-transparent' />
            ) : (
              'Cập nhật'
            )}
          </Button>
        </div>
      </form>
    </Form>
  );
};

export default memo(EditTemplate);
