'use client';

import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { GripHorizontal, Star } from 'lucide-react';
import { memo, useEffect } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';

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

const SkillsForm = ({ resumeData, setResumeData, currentTemplate }) => {
  const hasRating = currentTemplate?.hasRating || false;
  const skillOnly = currentTemplate?.skillOnly || false;

  const form = useForm({
    defaultValues: {
      skills: resumeData.skills || [],
    },
  });

  const { watch, trigger, control } = form;

  useEffect(() => {
    if (resumeData.skills && resumeData.skills.length) {
      const currentSkills = form.watch('skills');
      if (JSON.stringify(currentSkills) !== JSON.stringify(resumeData.skills)) {
        form.reset({ skills: resumeData.skills });
      }
    }
  }, [form, resumeData.skills]);

  useEffect(() => {
    const { unsubscribe } = watch(async (values) => {
      const isValid = await trigger();
      if (!isValid) return;
      setResumeData({
        ...resumeData,
        skills: values.skills?.filter((skill) => skill !== undefined) || [],
      });
    });
    return unsubscribe;
  }, [resumeData, setResumeData, trigger, watch]);

  const { fields, append, remove, move } = useFieldArray({
    control,
    name: 'skills',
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
        <h2 className='text-2xl font-semibold'>Kỹ năng</h2>
        <p className='text-sm text-muted-foreground'>Thêm các kỹ năng chuyên môn hoặc mềm của bạn.</p>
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
                <SkillItem
                  id={field.id}
                  key={field.id}
                  index={index}
                  form={form}
                  remove={remove}
                  hasRating={hasRating}
                  skillOnly={skillOnly}
                />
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
                  description: '',
                  rating: null,
                })
              }
            >
              + Thêm kỹ năng
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
};

const SkillItem = ({ id, form, index, remove, hasRating, skillOnly }) => {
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
        <span className='font-semibold'>Kỹ năng {index + 1}</span>
        <GripHorizontal
          {...attributes}
          {...listeners}
          className='size-5 cursor-grab text-muted-foreground focus:outline-none'
        />
      </div>

      <FormField
        control={form.control}
        name={`skills.${index}.name`}
        render={({ field }) => (
          <FormItem>
            <FormLabel>Tên kỹ năng</FormLabel>
            <FormControl>
              <Input {...field} placeholder='Ví dụ: Giao tiếp, Quản lý dự án' />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      {!hasRating ? (
        !skillOnly ? (
          <FormField
            control={form.control}
            name={`skills.${index}.description`}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Mô tả kỹ năng</FormLabel>
                <FormControl>
                  <Input {...field} placeholder='Ví dụ: Thành thạo tin học, tối ưu hiệu năng SEO' autoFocus />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        ) : null
      ) : (
        <FormField
          control={form.control}
          name={`skills.${index}.rating`}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Đánh giá mức độ thành thạo</FormLabel>
              <FormControl>
                <div className='flex gap-1'>
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((star) => (
                    <Star
                      key={star}
                      className={cn(
                        'w-6 h-6 cursor-pointer',
                        star <= (field.value || 0) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300',
                      )}
                      onClick={() => field.onChange(star)}
                    />
                  ))}
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      )}

      <Button variant='destructive' type='button' onClick={() => remove(index)}>
        Xóa kỹ năng
      </Button>
    </div>
  );
};

export default memo(SkillsForm);
