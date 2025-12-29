'use client';

import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormMessage } from '@/components/ui/form';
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

const HobbiesForm = ({ resumeData, setResumeData }) => {
  const form = useForm({
    defaultValues: {
      hobbies: resumeData.hobbies || [],
    },
  });

  const { control, watch, trigger } = form;

  useEffect(() => {
    if (resumeData.hobbies && resumeData.hobbies.length) {
      const currentHobbies = form.watch('hobbies');
      if (JSON.stringify(currentHobbies) !== JSON.stringify(resumeData.hobbies)) {
        form.reset({ hobbies: resumeData.hobbies });
      }
    }
  }, [form, resumeData.hobbies]);

  useEffect(() => {
    const { unsubscribe } = watch(async (values) => {
      const isValid = await trigger();
      if (!isValid) return;
      setResumeData({
        ...resumeData,
        hobbies: values.hobbies?.filter((hobby) => hobby !== undefined) || [],
      });
    });
    return unsubscribe;
  }, [resumeData, setResumeData, trigger, watch]);

  const { fields, append, remove, move } = useFieldArray({
    control: form.control,
    name: 'hobbies',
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
        <h2 className='text-2xl font-semibold'>Sở thích</h2>
        <p className='text-sm text-muted-foreground'>
          Liệt kê những sở thích, hoạt động bạn yêu thích trong cuộc sống.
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
                <HobbyItem id={field.id} key={field.id} index={index} form={form} remove={remove} />
              ))}
            </SortableContext>
          </DndContext>

          <div className='flex justify-center'>
            <Button
              variant='resume'
              type='button'
              onClick={() =>
                append({
                  description: '',
                })
              }
            >
              + Thêm sở thích
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
};

const HobbyItem = ({ id, form, index, remove }) => {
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
        <span className='font-semibold'>Sở thích {index + 1}</span>
        <GripHorizontal
          {...attributes}
          {...listeners}
          className='size-5 cursor-grab text-muted-foreground focus:outline-none'
        />
      </div>

      <FormField
        control={form.control}
        name={`hobbies.${index}.description`}
        render={({ field }) => (
          <FormItem>
            <FormControl>
              <Input {...field} placeholder='Ví dụ: Đọc sách, Chạy bộ, Du lịch, Chụp ảnh' />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <Button variant='destructive' type='button' onClick={() => remove(index)}>
        Xóa sở thích
      </Button>
    </div>
  );
};

export default memo(HobbiesForm);
