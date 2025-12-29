'use client';

import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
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
import { memo, useEffect } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';

const ActivitiesForm = ({ resumeData, setResumeData }) => {
  const form = useForm({
    defaultValues: {
      activities: resumeData.activities || [],
    },
  });

  const { control, watch, trigger } = form;

  useEffect(() => {
    if (resumeData.activities && resumeData.activities.length) {
      const currentActivities = form.watch('activities');
      if (JSON.stringify(currentActivities) !== JSON.stringify(resumeData.activities)) {
        form.reset({ activities: resumeData.activities });
      }
    }
  }, [form, resumeData.activities]);

  useEffect(() => {
    const { unsubscribe } = watch(async (values) => {
      const isValid = await trigger();
      if (!isValid) return;
      setResumeData({
        ...resumeData,
        activities: values.activities?.filter((act) => act !== undefined) || [],
      });
    });
    return unsubscribe;
  }, [resumeData, setResumeData, trigger, watch]);

  const { fields, append, remove, move } = useFieldArray({
    control,
    name: 'activities',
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
        <h2 className='text-2xl font-semibold'>Hoạt động</h2>
        <p className='text-sm text-muted-foreground'>
          Liệt kê những hoạt động ngoại khóa, tình nguyện hoặc sự kiện bạn đã tham gia.
        </p>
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
                <ActivitiesItem id={field.id} key={field.id} index={index} form={form} remove={remove} />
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
              + Thêm hoạt động
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
};

const ActivitiesItem = ({ id, form, index, remove }) => {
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
        <span className='font-semibold'>Hoạt động {index + 1}</span>
        <GripHorizontal
          {...attributes}
          {...listeners}
          className='size-5 cursor-grab text-muted-foreground focus:outline-none'
        />
      </div>

      <FormField
        control={form.control}
        name={`activities.${index}.name`}
        render={({ field }) => (
          <FormItem>
            <FormLabel>Tên hoạt động</FormLabel>
            <FormControl>
              <Input {...field} autoFocus placeholder='Ví dụ: Câu lạc bộ tiếng Anh, Nhóm thiện nguyện Mùa hè xanh' />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name={`activities.${index}.position`}
        render={({ field }) => (
          <FormItem>
            <FormLabel>Vai trò của bạn</FormLabel>
            <FormControl>
              <Input {...field} placeholder='Ví dụ: Thành viên, Trưởng nhóm, Người tổ chức' />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <div className='grid grid-cols-2 gap-3'>
        <FormField
          control={form.control}
          name={`activities.${index}.start_date`}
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
          name={`activities.${index}.end_date`}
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
        name={`activities.${index}.description`}
        render={({ field }) => (
          <FormItem>
            <FormLabel>Mô tả hoạt động</FormLabel>
            <FormControl>
              <Input {...field} placeholder='Mô tả ngắn gọn nội dung hoạt động và những gì bạn đã đóng góp' />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <Button variant='destructive' type='button' onClick={() => remove(index)}>
        Xóa hoạt động
      </Button>
    </div>
  );
};

export default memo(ActivitiesForm);
