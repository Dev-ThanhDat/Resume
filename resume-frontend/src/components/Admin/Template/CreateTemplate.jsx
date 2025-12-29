'use client';

import { createTemplate, getAllCategoryByUser, getAllLevelByUser, getCollaboratorsUser } from '@/apis/axios';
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
  title: z
    .string()
    .min(3, 'Tên template phải có ít nhất 3 ký tự')
    .max(100, 'Tên template không được vượt quá 100 ký tự')
    .trim(),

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

  point_price: z.preprocess(
    (val) => (val === '' || val === null ? undefined : Number(val)),
    z.number('Điểm không hợp lệ, phải là số'),
  ),

  direct_price: z.preprocess(
    (val) => (val === '' || val === null ? undefined : Number(val)),
    z.number('Giá không hợp lệ, phải là số'),
  ),

  is_free: z.enum(['true', 'false']),
  is_blocked: z.enum(['true', 'false']),

  template_code: z.string('Mã template bắt buộc'),

  categoryId: z.preprocess(
    (val) => (val === '' || val === null ? undefined : Number(val)),
    z.number('Danh mục bắt buộc'),
  ),

  levelId: z.preprocess((val) => (val === '' || val === null ? undefined : Number(val)), z.number('Cấp độ bắt buộc')),

  collaboratorId: z.preprocess(
    (val) => (val === '' || val === null ? undefined : Number(val)),
    z.number().nullable().optional(),
  ),
});

const defaultValues = {
  title: '',
  preview_url: null,
  point_price: null,
  direct_price: null,
  categoryId: null,
  levelId: null,
  collaboratorId: null,
  is_blocked: 'true',
  is_free: 'false',
};

const CreateTemplate = () => {
  const router = useRouter();
  const [categoryOptions, setCategoryOptions] = useState([]);
  const [levelOptions, setLevelOptions] = useState([]);
  const [collaboratorOptions, setCollaboratorOptions] = useState([]);

  const form = useForm({ resolver: zodResolver(formSchema), defaultValues });
  const {
    handleSubmit,
    control,
    reset,
    formState: { isSubmitting, errors },
  } = form;

  useEffect(() => {
    (async () => {
      const [cats, lvls, coll] = await Promise.all([
        getAllCategoryByUser(),
        getAllLevelByUser(),
        getCollaboratorsUser(),
      ]);
      setCategoryOptions(cats.categories);
      setLevelOptions(lvls.levels);
      setCollaboratorOptions(coll.collaborators);
    })();
  }, []);

  const categoryOptionsMemo = useMemo(
    () => categoryOptions.map((c) => ({ value: c.id, label: c.name })),
    [categoryOptions],
  );

  const levelOptionsMemo = useMemo(() => levelOptions.map((l) => ({ value: l.id, label: l.name })), [levelOptions]);

  const collaboratorOptionsMemo = useMemo(
    () => [
      { value: '', label: '--- Không chọn ---' },
      ...collaboratorOptions.map((c) => ({ value: c.id, label: c.email })),
    ],
    [collaboratorOptions],
  );

  const onSubmit = useCallback(
    async (data) => {
      const formData = new FormData();
      Object.entries(data).forEach(([k, v]) => v !== null && v !== undefined && formData.append(k, v));
      const res = await createTemplate(formData);
      if (res.success) {
        router.push('/quan-tri/mau-resume');
        reset(defaultValues);
        toastSuccess(res.message);
      }
    },
    [reset, router],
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
          <div className='flex flex-col items-start w-full gap-5 mb-5 lg:flex-row'>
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
                <FormItem>
                  <FormLabel>Mã:</FormLabel>
                  <FormControl>
                    <Input placeholder='Vui lòng nhập mã...' {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className='flex flex-col items-start w-full gap-5 mb-5 lg:flex-row'>
            <FormField
              control={control}
              name='point_price'
              render={({ field }) => (
                <FormItem className='flex-1'>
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
                <FormItem className='flex-1'>
                  <FormLabel>Tiền chuyển khoản:</FormLabel>
                  <FormControl>
                    <NumberInput field={field} placeholder='Nhập tiền...' />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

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
              name='collaboratorId'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Cộng tác viên:</FormLabel>
                  <FormControl>
                    <ComboboxField field={field} placeholder='Chọn cộng tác viên' options={collaboratorOptionsMemo} />
                  </FormControl>
                </FormItem>
              )}
            />
          </div>

          <div className='flex flex-col items-start w-full gap-5 mb-5 lg:flex-row'>
            <FormField
              control={control}
              name='is_blocked'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Chặn:</FormLabel>
                  <FormControl>
                    <SelectField
                      field={field}
                      placeholder='Chọn chặn không'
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
              'Tạo'
            )}
          </Button>
        </div>
      </form>
    </Form>
  );
};

export default memo(CreateTemplate);

/*
 <div className='my-5'>
            <FormLabel>Màu sắc:</FormLabel>
            <div className='flex flex-col gap-3'>
              {colors.map((c, i) => (
                <div key={i} className='flex items-center gap-2'>
                  <input
                    type='color'
                    value={c}
                    onChange={(e) => updateColor(i, e.target.value)}
                    className='w-10 h-10 rounded'
                  />
                  <Input
                    value={c}
                    onChange={(e) => updateColor(i, e.target.value)}
                    placeholder='Nhập mã màu...'
                  />
                  <Button type='button' variant='destructive' onClick={() => removeColor(i)}>
                    Xoá
                  </Button>
                </div>
              ))}
              <Button type='button' variant='outline' onClick={addColor}>
                + Thêm màu
              </Button>
              {errors.colors && <p className='text-sm text-red-500'>{errors.colors.message as string}</p>}
            </div>
          </div>
*/
