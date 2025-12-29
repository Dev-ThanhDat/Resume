'use client';

import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { modulesQuill } from '@/utils/modulesQuill';
import { GripHorizontal } from 'lucide-react';
import dynamic from 'next/dynamic';
import { memo, useEffect } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';

const ReactQuill = dynamic(() => import('react-quill'), { ssr: false });

const WorkExperienceForm = ({ resumeData, setResumeData }) => {
  const form = useForm({
    defaultValues: {
      workExperiences: resumeData.workExperiences || [],
    },
  });

  const { control, watch, trigger } = form;

  useEffect(() => {
    const { unsubscribe } = watch(async (values) => {
      const isValid = await trigger();
      if (!isValid) return;
      setResumeData({
        ...resumeData,
        workExperiences: values.workExperiences?.filter((exp) => exp !== undefined) || [],
      });
    });
    return unsubscribe;
  }, [resumeData, setResumeData, trigger, watch]);

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'workExperiences',
  });

  return (
    <div className='max-w-xl mx-auto space-y-6'>
      <div className='space-y-1.5 text-center'>
        <h2 className='text-2xl font-semibold'>Kinh nghiệm làm việc</h2>
        <p className='text-sm text-muted-foreground'>
          Hãy thêm những vị trí công việc quan trọng mà bạn đã từng đảm nhiệm.
        </p>
      </div>
      <Form {...form}>
        <form className='space-y-5'>
          {fields.map((field, index) => (
            <WorkExperienceItem id={field.id} key={field.id} index={index} form={form} remove={remove} />
          ))}
          <div className='flex justify-center'>
            <Button
              variant='resume'
              type='button'
              onClick={() =>
                append({
                  position: '',
                  company: '',
                  start_date: '',
                  end_date: '',
                  description: '',
                })
              }
            >
              + Thêm kinh nghiệm
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
};

const WorkExperienceItem = ({ id, form, index, remove }) => {
  return (
    <div className='p-3 space-y-3 border rounded-md bg-background'>
      <div className='flex justify-between gap-2'>
        <span className='font-semibold'>Kinh nghiệm {index + 1}</span>
        <GripHorizontal className='size-5 cursor-grab text-muted-foreground focus:outline-none' />
      </div>

      <FormField
        control={form.control}
        name={`workExperiences.${index}.company`}
        render={({ field }) => (
          <FormItem>
            <FormLabel>Tên công ty</FormLabel>
            <FormControl>
              <Input {...field} placeholder='Ví dụ: FPT, VNG' autoFocus />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name={`workExperiences.${index}.position`}
        render={({ field }) => (
          <FormItem>
            <FormLabel>Vị trí công việc</FormLabel>
            <FormControl>
              <Input {...field} placeholder='Ví dụ: Quản lý dự án' />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <div className='grid grid-cols-2 gap-3'>
        <FormField
          control={form.control}
          name={`workExperiences.${index}.start_date`}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Ngày bắt đầu</FormLabel>
              <FormControl>
                <Input {...field} placeholder='Ví dụ: MM/YYYY' />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name={`workExperiences.${index}.end_date`}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Ngày kết thúc</FormLabel>
              <FormControl>
                <Input {...field} placeholder='Ví dụ: MM/YYYY hoặc Hiện tại' />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>

      <FormField
        control={form.control}
        name={`workExperiences.${index}.description`}
        render={({ field }) => (
          <FormItem>
            <FormLabel>Mô tả công việc</FormLabel>
            <FormControl>
              <ReactQuill
                theme='snow'
                value={field.value || ''}
                onChange={field.onChange}
                modules={modulesQuill}
                placeholder='Mô tả những công việc, thành tựu và trách nhiệm chính của bạn tại vị trí này...'
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <Button variant='destructive' type='button' onClick={() => remove(index)}>
        Xóa kinh nghiệm
      </Button>
    </div>
  );
};

export default memo(WorkExperienceForm);
