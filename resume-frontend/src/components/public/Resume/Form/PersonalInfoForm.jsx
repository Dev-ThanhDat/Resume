'use client';

import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { zodResolver } from '@hookform/resolvers/zod';
import { memo, useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import z from 'zod';

const schema = z.object({
  avatar_url: z
    .union([z.instanceof(File), z.string().nullable()])
    .refine(
      (file) =>
        file === null ||
        typeof file === 'string' ||
        ['image/jpeg', 'image/png', 'image/webp', 'image/jpg', 'image/gif'].includes(file.type),
      {
        message: 'Chỉ cho phép JPG, PNG, GIF, WEBP',
      },
    )
    .refine((file) => file === null || typeof file === 'string' || file.size <= 2 * 1024 * 1024, {
      message: 'Kích thước ảnh tối đa là 2MB',
    }),
});

const PersonalInfoForm = ({ resumeData, setResumeData, setIsFormValid }) => {
  const photoInputRef = useRef(null);

  const form = useForm({
    resolver: zodResolver(schema),
    mode: 'onChange',
    defaultValues: {
      email: resumeData.email ?? '',
      phone: resumeData.phone ?? '',
      dob: resumeData.dob ?? '',
      username: resumeData.username ?? '',
      job_title: resumeData.job_title ?? '',
      address: resumeData.address ?? '',
      website: resumeData.website ?? '',
      summary: resumeData.summary ?? '',
      avatar_url: resumeData.avatar_url ?? null,
    },
  });

  useEffect(() => {
    setIsFormValid(form.formState.isValid);
  }, [form.formState.isValid, setIsFormValid]);

  return (
    <div className='max-w-xl mx-auto space-y-6'>
      <div className='space-y-1.5 text-center'>
        <h2 className='text-2xl font-semibold capitalize'>Thông tin cá nhân</h2>
        <p className='text-sm text-muted-foreground'>Hãy cung cấp thông tin cơ bản của bạn.</p>
      </div>

      <Form {...form}>
        <form className='flex flex-col w-full space-y-5'>
          <FormField
            control={form.control}
            name='avatar_url'
            render={({ field: { value, ...fieldValues } }) => (
              <FormItem>
                <FormLabel>Ảnh đại diện</FormLabel>
                <div className='flex items-center gap-2'>
                  <FormControl>
                    <Input
                      {...fieldValues}
                      type='file'
                      accept='image/*'
                      onChange={(e) => {
                        const file = e.target.files?.[0] || null;
                        fieldValues.onChange(file);
                        setResumeData((prev) => ({ ...prev, avatar_url: file }));

                        form.trigger('avatar_url');
                      }}
                      ref={photoInputRef}
                    />
                  </FormControl>
                  <Button
                    type='button'
                    variant='destructive'
                    className='text-xs'
                    onClick={() => {
                      fieldValues.onChange(null);
                      if (photoInputRef.current) photoInputRef.current.value = '';
                      setResumeData((prev) => ({ ...prev, avatar_url: null }));

                      form.trigger('avatar_url');
                    }}
                  >
                    Xóa
                  </Button>
                </div>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className='flex gap-5'>
            <FormField
              control={form.control}
              name='username'
              render={({ field }) => (
                <FormItem className='flex-1'>
                  <FormLabel>Họ và tên</FormLabel>
                  <FormControl>
                    <Input
                      placeholder='Ví dụ: Nguyễn Văn A'
                      {...field}
                      onChange={(e) => {
                        field.onChange(e);
                        setResumeData((prev) => ({ ...prev, username: e.target.value }));
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='job_title'
              render={({ field }) => (
                <FormItem className='flex-1'>
                  <FormLabel>Chức danh / Vị trí ứng tuyển</FormLabel>
                  <FormControl>
                    <Input
                      placeholder='Ví dụ: Lập trình viên'
                      {...field}
                      onChange={(e) => {
                        field.onChange(e);
                        setResumeData((prev) => ({ ...prev, job_title: e.target.value }));
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={form.control}
            name='email'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input
                    type='email'
                    placeholder='Ví dụ: example@gmail.com'
                    {...field}
                    onChange={(e) => {
                      field.onChange(e);
                      setResumeData((prev) => ({ ...prev, email: e.target.value }));
                    }}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className='flex gap-5'>
            <FormField
              control={form.control}
              name='phone'
              render={({ field }) => (
                <FormItem className='flex-1'>
                  <FormLabel>Số điện thoại</FormLabel>
                  <FormControl>
                    <Input
                      type='tel'
                      placeholder='Ví dụ: 0912345678'
                      {...field}
                      onChange={(e) => {
                        field.onChange(e);
                        setResumeData((prev) => ({ ...prev, phone: e.target.value }));
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='dob'
              render={({ field }) => (
                <FormItem className='flex-1'>
                  <FormLabel>Ngày sinh</FormLabel>
                  <FormControl>
                    <Input
                      placeholder='Ví dụ: MM/YYYY'
                      {...field}
                      onChange={(e) => {
                        field.onChange(e);
                        setResumeData((prev) => ({ ...prev, dob: e.target.value }));
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={form.control}
            name='address'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Địa chỉ</FormLabel>
                <FormControl>
                  <Input
                    placeholder='Ví dụ: Cái Răng, TP. Cần Thơ'
                    {...field}
                    onChange={(e) => {
                      field.onChange(e);
                      setResumeData((prev) => ({ ...prev, address: e.target.value }));
                    }}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name='website'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Website / LinkedIn</FormLabel>
                <FormControl>
                  <Input
                    placeholder='Ví dụ: https://linkedin.com/in/tenban'
                    {...field}
                    onChange={(e) => {
                      field.onChange(e);
                      setResumeData((prev) => ({ ...prev, website: e.target.value }));
                    }}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name='summary'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Mục tiêu nghề nghiệp</FormLabel>
                <FormControl>
                  <Textarea
                    {...field}
                    placeholder='Hãy mô tả mục tiêu nghề nghiệp ngắn hạn và dài hạn của bạn...'
                    onChange={(e) => {
                      field.onChange(e);
                      setResumeData((prev) => ({ ...prev, summary: e.target.value }));
                    }}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </form>
      </Form>
    </div>
  );
};

export default memo(PersonalInfoForm);
