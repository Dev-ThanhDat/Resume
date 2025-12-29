import { updateLevel } from '@/apis/axios';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTrigger } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toastSuccess } from '@/hooks/useToast';
import { getLevelListByAdmin } from '@/redux/actions/levelAction';
import { zodResolver } from '@hookform/resolvers/zod';
import { DialogDescription, DialogTitle } from '@radix-ui/react-dialog';
import { SquarePen } from 'lucide-react';
import { memo, useCallback, useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useDispatch } from 'react-redux';
import { z } from 'zod';

const FormSchema = z.object({
  name: z.string().min(3, 'Tên cấp độ phải có ít nhất 3 ký tự').max(20, 'Tên cấp độ không được quá 20 ký tự').trim(),
  position: z.number({ invalid_type_error: 'Vị trí phải là số' }).min(1, 'Vị trí phải lớn hơn hoặc bằng 1'),
  is_blocked: z.boolean(),
});

const defaultValues = {
  name: '',
  position: 1,
  is_blocked: false,
};

const EditLevelDialog = ({ category }) => {
  const dispatch = useDispatch();
  const [open, setOpen] = useState(false);

  const form = useForm({
    resolver: zodResolver(FormSchema),
    defaultValues,
  });

  const { reset, handleSubmit, control, setValue, formState } = form;

  useEffect(() => {
    if (open && category) {
      setValue('name', category.name);
      setValue('position', category.position || 1);
      setValue('is_blocked', category.is_blocked || false);
    }
  }, [open, category, setValue]);

  const onSubmit = useCallback(
    async (data) => {
      const response = await updateLevel(category.id, data);
      if (response.success) {
        reset();
        setOpen(false);
        dispatch(getLevelListByAdmin({ page: 1 }));
        toastSuccess(response.message);
      }
    },
    [category?.id, dispatch, reset],
  );

  const submitButtonContent = useMemo(
    () =>
      formState.isSubmitting ? (
        <div className='w-[20px] h-[20px] border-2 border-white rounded-full animate-spin border-t-transparent' />
      ) : (
        'Xác nhận'
      ),
    [formState.isSubmitting],
  );

  return (
    <Dialog
      open={open}
      onOpenChange={(isOpen) => {
        setOpen(isOpen);
        if (!isOpen) reset();
      }}
    >
      <DialogTrigger asChild>
        <Button
          variant='secondary'
          size='iconEdit'
          className='transition-all text-orange-f265 hover:bg-orange-f265 hover:text-white '
        >
          <SquarePen />
        </Button>
      </DialogTrigger>
      <DialogContent className='md:max-w-[425px]'>
        <DialogHeader>
          <DialogTitle className='text-2xl font-semibold capitalize text-black-2828'>Sửa cấp độ</DialogTitle>
          <DialogDescription className='text-[12px]'>Nhập thông tin cấp độ mới và nhấn Xác nhận.</DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={handleSubmit(onSubmit)} className='space-y-[17px]'>
            <FormField
              control={control}
              name='name'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tên cấp độ:</FormLabel>
                  <FormControl>
                    <Input placeholder='Vui lòng nhập tên cấp độ...' {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={control}
              name='position'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Vị trí:</FormLabel>
                  <FormControl>
                    <Input
                      type='number'
                      placeholder='Nhập vị trí...'
                      {...field}
                      onChange={(e) => field.onChange(Number(e.target.value))}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={control}
              name='is_blocked'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Chặn:</FormLabel>
                  <FormControl>
                    <Select
                      value={field.value ? 'true' : 'false'}
                      onValueChange={(val) => field.onChange(val === 'true')}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder='Chọn trạng thái' />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value='false'>Không</SelectItem>
                        <SelectItem value='true'>Có</SelectItem>
                      </SelectContent>
                    </Select>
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

export default memo(EditLevelDialog);
