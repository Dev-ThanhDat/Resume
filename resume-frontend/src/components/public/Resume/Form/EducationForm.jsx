'use client';

import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { modulesQuill } from '@/utils/modulesQuill';
import { closestCenter, DndContext, KeyboardSensor, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { restrictToVerticalAxis } from '@dnd-kit/modifiers';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripHorizontal } from 'lucide-react';
import dynamic from 'next/dynamic';
import { memo, useEffect } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';

const ReactQuill = dynamic(() => import('react-quill'), { ssr: false });

const EducationForm = ({ resumeData, setResumeData }) => {
  const form = useForm({
    defaultValues: {
      educations: resumeData.educations || [],
    },
  });

  useEffect(() => {
    if (resumeData.educations && resumeData.educations.length) {
      const currentEducations = form.watch('educations');
      if (JSON.stringify(currentEducations) !== JSON.stringify(resumeData.educations)) {
        form.reset({ educations: resumeData.educations });
      }
    }
  }, [form, resumeData.educations]);

  useEffect(() => {
    const { unsubscribe } = form.watch(async (values) => {
      const isValid = await form.trigger();
      if (!isValid) return;
      setResumeData({
        ...resumeData,
        educations: values.educations?.filter((edu) => edu !== undefined) || [],
      });
    });
    return unsubscribe;
  }, [form, resumeData, setResumeData]);

  const { fields, append, remove, move } = useFieldArray({
    control: form.control,
    name: 'educations',
  });

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  function handleDragEnd(event) {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      const oldIndex = fields.findIndex((field) => field.id === active.id);
      const newIndex = fields.findIndex((field) => field.id === over.id);
      move(oldIndex, newIndex);
      return arrayMove(fields, oldIndex, newIndex);
    }
  }

  return (
    <div className='max-w-xl mx-auto space-y-6'>
      <div className='space-y-1.5 text-center'>
        <h2 className='text-2xl font-semibold'>Học vấn</h2>
        <p className='text-sm text-muted-foreground'>Thêm nhiều quá trình học tập nếu cần.</p>
      </div>

      <Form {...form}>
        <form className='space-y-5'>
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
            modifiers={[restrictToVerticalAxis]}
          >
            <SortableContext items={fields} strategy={verticalListSortingStrategy}>
              {fields.map((field, index) => (
                <EducationItem key={field.id} id={field.id} index={index} form={form} remove={remove} />
              ))}
            </SortableContext>
          </DndContext>
          <div className='flex justify-center'>
            <Button
              variant='resume'
              type='button'
              onClick={() =>
                append({
                  school: '',
                  subjects: '',
                  start_date: '',
                  end_date: '',
                  description: '',
                })
              }
            >
              + Thêm học vấn
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
};

const EducationItem = ({ id, form, index, remove }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });

  return (
    <div
      className={cn(
        'p-3 space-y-3 border rounded-md bg-background',
        isDragging && 'relative z-50 cursor-grab shadow-xl',
      )}
      ref={setNodeRef}
      style={{
        transform: CSS.Transform?.toString(transform),
        transition,
      }}
    >
      <div className='flex justify-between gap-2'>
        <span className='font-semibold'>Học vấn {index + 1}</span>
        <GripHorizontal
          {...attributes}
          {...listeners}
          className='size-5 cursor-grab text-muted-foreground focus:outline-none'
        />
      </div>

      <FormField
        control={form.control}
        name={`educations.${index}.school`}
        render={({ field }) => (
          <FormItem>
            <FormLabel>Tên trường học</FormLabel>
            <FormControl>
              <Input {...field} placeholder='Ví dụ: Đại học, Cao Đẳng' />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name={`educations.${index}.subjects`}
        render={({ field }) => (
          <FormItem>
            <FormLabel>Ngành học / Chuyên ngành</FormLabel>
            <FormControl>
              <Input {...field} placeholder='Ví dụ: Công nghệ thông tin' autoFocus />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <div className='grid grid-cols-2 gap-3'>
        <FormField
          control={form.control}
          name={`educations.${index}.start_date`}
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
          name={`educations.${index}.end_date`}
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
        name={`educations.${index}.description`}
        render={({ field }) => (
          <FormItem>
            <FormLabel>Mô tả quá trình học tập</FormLabel>
            <FormControl>
              <ReactQuill
                theme='snow'
                value={field.value || ''}
                onChange={field.onChange}
                modules={modulesQuill}
                placeholder='Mô tả quá trình học tập, thành tích nổi bật hoặc hoạt động ngoại khóa...'
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <Button variant='destructive' type='button' onClick={() => remove(index)}>
        Xóa học vấn
      </Button>
    </div>
  );
};

export default memo(EducationForm);
