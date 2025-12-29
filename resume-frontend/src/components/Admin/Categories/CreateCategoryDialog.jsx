import { createCategory } from '@/apis/axios';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTrigger } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { toastSuccess } from '@/hooks/useToast';
import { getCategoryListByAdmin } from '@/redux/actions/categoryAction';
import { zodResolver } from '@hookform/resolvers/zod';
import { DialogDescription, DialogTitle } from '@radix-ui/react-dialog';
import { Plus } from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useDispatch } from 'react-redux';
import { z } from 'zod';

const FormSchema = z.object({
  name: z
    .string()
    .min(2, 'Tên danh mục phải có ít nhất 2 ký tự')
    .max(20, 'Tên danh mục không được quá 20 ký tự')
    .trim(),
});

const defaultValues = { name: '' };

const CreateCategoryDialog = () => {
  const dispatch = useDispatch();
  const [open, setOpen] = useState(false);

  const form = useForm({
    resolver: zodResolver(FormSchema),
    defaultValues,
  });

  const { reset, handleSubmit, control, formState } = form;

  const onSubmit = useCallback(
    async (data) => {
      const { name } = data;
      const response = await createCategory(name);
      if (response.success) {
        reset();
        setOpen(false);
        dispatch(getCategoryListByAdmin({ page: 1 }));
        toastSuccess(response.message);
      }
    },
    [dispatch, reset],
  );

  const submitButtonContent = useMemo(() => {
    return formState.isSubmitting ? (
      <div className='w-[20px] h-[20px] border-2 border-white rounded-full animate-spin border-t-transparent' />
    ) : (
      'Tạo'
    );
  }, [formState.isSubmitting]);

  return (
    <Dialog
      open={open}
      onOpenChange={(isOpen) => {
        setOpen(isOpen);
        if (isOpen) reset();
      }}
    >
      <DialogTrigger asChild>
        <Button variant='alertOk'>
          <Plus /> Thêm Danh mục
        </Button>
      </DialogTrigger>
      <DialogContent className='md:max-w-[425px]'>
        <DialogHeader>
          <DialogTitle className='text-2xl font-semibold capitalize text-black-2828'>Thêm Danh mục</DialogTitle>
          <DialogDescription className='text-[12px]'>Nhập thông tin danh mục mới và nhấn Xác nhận.</DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={handleSubmit(onSubmit)} className='space-y-[17px]'>
            <FormField
              control={control}
              name='name'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tên danh mục:</FormLabel>
                  <FormControl>
                    <Input placeholder='Vui lòng nhập tên danh mục...' {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button disabled={formState.isSubmitting} type='submit' variant='auth' className='w-full'>
              {submitButtonContent}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default CreateCategoryDialog;
