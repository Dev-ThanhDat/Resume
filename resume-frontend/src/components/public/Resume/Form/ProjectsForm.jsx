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

const ProjectsForm = ({ resumeData, setResumeData }) => {
  const form = useForm({
    defaultValues: {
      projects: resumeData.projects || [],
    },
  });

  const { control, watch, trigger } = form;

  useEffect(() => {
    if (resumeData.projects && resumeData.projects.length) {
      const currentProjects = form.watch('projects');
      if (JSON.stringify(currentProjects) !== JSON.stringify(resumeData.projects)) {
        form.reset({ projects: resumeData.projects });
      }
    }
  }, [form, resumeData.projects]);

  useEffect(() => {
    const subscription = watch((values) => {
      setResumeData((prev) => ({
        ...prev,
        projects: values.projects?.filter(Boolean),
      }));
    });
    return () => subscription.unsubscribe();
  }, [watch, setResumeData]);

  const { fields, append, remove, move } = useFieldArray({
    control,
    name: 'projects',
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
        <h2 className='text-2xl font-semibold'>Dự án</h2>
        <p className='text-sm text-muted-foreground'>Hãy chia sẻ các dự án nổi bật bạn từng tham gia.</p>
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
                <ProjectItem id={field.id} key={field.id} index={index} form={form} remove={remove} />
              ))}
            </SortableContext>
          </DndContext>

          <div className='flex justify-center'>
            <Button
              variant='resume'
              type='button'
              onClick={() =>
                append({
                  name: '',
                  position: '',
                  start_date: '',
                  end_date: '',
                  description: '',
                })
              }
            >
              + Thêm dự án
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
};

const ProjectItem = ({ id, form, index, remove }) => {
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
        <span className='font-semibold'>Dự án {index + 1}</span>
        <GripHorizontal
          {...attributes}
          {...listeners}
          className='size-5 cursor-grab text-muted-foreground focus:outline-none'
        />
      </div>

      <FormField
        control={form.control}
        name={`projects.${index}.name`}
        render={({ field }) => (
          <FormItem>
            <FormLabel>Tên dự án</FormLabel>
            <FormControl>
              <Input {...field} autoFocus placeholder='Ví dụ: Hệ thống quản lý bán hàng' />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name={`projects.${index}.position`}
        render={({ field }) => (
          <FormItem>
            <FormLabel>Vai trò</FormLabel>
            <FormControl>
              <Input {...field} placeholder='Ví dụ: Lập trình viên Backend' />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <div className='grid grid-cols-2 gap-3'>
        <FormField
          control={form.control}
          name={`projects.${index}.start_date`}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Bắt đầu</FormLabel>
              <FormControl>
                <Input {...field} placeholder='Ví dụ: MM/YYYY' />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name={`projects.${index}.end_date`}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Kết thúc</FormLabel>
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
        name={`projects.${index}.description`}
        render={({ field }) => (
          <FormItem>
            <FormLabel>Mô tả dự án</FormLabel>
            <FormControl>
              <ReactQuill
                theme='snow'
                value={field.value || ''}
                onChange={field.onChange}
                modules={modulesQuill}
                placeholder='Mô tả ngắn gọn về mục tiêu, công nghệ và đóng góp của bạn trong dự án'
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <Button variant='destructive' type='button' onClick={() => remove(index)}>
        Xóa dự án
      </Button>
    </div>
  );
};

export default memo(ProjectsForm);
