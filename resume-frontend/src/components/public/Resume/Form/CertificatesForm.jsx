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

const CertificatesForm = ({ resumeData, setResumeData }) => {
  const form = useForm({
    defaultValues: {
      certificates: resumeData.certificates || [],
    },
  });

  const { control, watch, trigger } = form;

  useEffect(() => {
    if (resumeData.certificates && resumeData.certificates.length) {
      const currentCertificates = form.watch('certificates');
      if (JSON.stringify(currentCertificates) !== JSON.stringify(resumeData.certificates)) {
        form.reset({ certificates: resumeData.certificates });
      }
    }
  }, [form, resumeData.certificates]);

  useEffect(() => {
    const { unsubscribe } = watch(async (values) => {
      const isValid = await trigger();
      if (!isValid) return;
      setResumeData({
        ...resumeData,
        certificates: values.certificates?.filter((cert) => cert !== undefined) || [],
      });
    });
    return unsubscribe;
  }, [resumeData, setResumeData, trigger, watch]);

  const { fields, append, remove, move } = useFieldArray({
    control,
    name: 'certificates',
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
        <h2 className='text-2xl font-semibold'>Chứng chỉ / Chứng nhận</h2>
        <p className='text-sm text-muted-foreground'>Liệt kê các chứng chỉ, chứng nhận, bằng cấp bạn đã đạt được.</p>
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
                <CertificateItem id={field.id} key={field.id} index={index} form={form} remove={remove} />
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
                  time: '',
                  place: '',
                })
              }
            >
              + Thêm Chứng chỉ / Chứng nhận
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
};

const CertificateItem = ({ id, form, index, remove }) => {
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
        <span className='font-semibold'>Chứng chỉ / Chứng nhận {index + 1}</span>
        <GripHorizontal
          {...attributes}
          {...listeners}
          className='size-5 cursor-grab text-muted-foreground focus:outline-none'
        />
      </div>

      <FormField
        control={form.control}
        name={`certificates.${index}.name`}
        render={({ field }) => (
          <FormItem>
            <FormLabel>Tên chứng chỉ / chứng nhận</FormLabel>
            <FormControl>
              <Input {...field} autoFocus placeholder='Ví dụ: TOEIC 900, AWS Certified Solutions Architect' />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name={`certificates.${index}.place`}
        render={({ field }) => (
          <FormItem>
            <FormLabel>Nơi cấp</FormLabel>
            <FormControl>
              <Input {...field} autoFocus placeholder='Cần Thơ' />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name={`certificates.${index}.time`}
        render={({ field }) => (
          <FormItem>
            <FormLabel>Thời gian cấp</FormLabel>
            <FormControl>
              <Input {...field} placeholder='Ví dụ: MM/YYYY' />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <Button variant='destructive' type='button' onClick={() => remove(index)}>
        Xóa chứng chỉ / chứng nhận
      </Button>
    </div>
  );
};

export default memo(CertificatesForm);
