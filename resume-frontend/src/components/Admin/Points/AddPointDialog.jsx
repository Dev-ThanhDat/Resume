'use client';

import { givePointToUser } from '@/apis/axios';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTrigger } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { toastSuccess } from '@/hooks/useToast';
import { getTransactionHistoryPointListByAdmin } from '@/redux/actions/pointAction';
import { zodResolver } from '@hookform/resolvers/zod';
import { DialogDescription, DialogTitle } from '@radix-ui/react-dialog';
import { Plus } from 'lucide-react';
import React, { useCallback, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useDispatch } from 'react-redux';
import { z } from 'zod';

const FormSchema = z.object({
  email: z.email('Email không hợp lệ'),
  phone: z
    .string()
    .min(9, 'Số điện thoại phải có ít nhất 9 chữ số')
    .max(15, 'Số điện thoại không được quá 15 chữ số')
    .regex(/^[0-9]+$/, 'Số điện thoại chỉ được chứa số'),
  point: z.coerce.number({ invalid_type_error: 'Điểm phải là số' }).positive('Điểm phải lớn hơn 0'),
  note: z.string().optional(),
});

const AddPointDialog = React.memo(() => {
  const dispatch = useDispatch();
  const [open, setOpen] = useState(false);

  const form = useForm({
    resolver: zodResolver(FormSchema),
    defaultValues: { email: '', phone: '', point: 0, note: '' },
  });

  const { reset, handleSubmit, control, formState } = form;
  const { isSubmitting } = formState;

  const handleOpenChange = useCallback(
    (isOpen) => {
      setOpen(isOpen);
      if (!isOpen) reset();
    },
    [reset],
  );

  const onSubmit = useCallback(
    async (data) => {
      const { email, phone, point, note } = data;
      const response = await givePointToUser(email, phone, point, note);

      if (response.success) {
        reset();
        setOpen(false);
        dispatch(getTransactionHistoryPointListByAdmin({ page: 1 }));
        toastSuccess(response.message);
      }
    },
    [dispatch, reset],
  );

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button variant='alertOk'>
          <Plus /> Cộng điểm
        </Button>
      </DialogTrigger>

      <DialogContent className='md:max-w-[425px]'>
        <DialogHeader>
          <DialogTitle className='text-2xl font-semibold capitalize text-black-2828'>
            Cộng điểm cho người dùng
          </DialogTitle>
          <DialogDescription className='text-[12px]'>
            Nhập email, số điểm và ghi chú, sau đó nhấn Xác nhận.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={handleSubmit(onSubmit)} className='space-y-[17px]'>
            <FormField
              control={control}
              name='email'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email:</FormLabel>
                  <FormControl>
                    <Input type='email' placeholder='Nhập email người nhận...' {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={control}
              name='phone'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Số điện thoại:</FormLabel>
                  <FormControl>
                    <Input placeholder='Vui lòng nhập số điện thoại...' {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={control}
              name='point'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Số điểm:</FormLabel>
                  <FormControl>
                    <Input type='number' placeholder='Nhập số điểm...' {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={control}
              name='note'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Ghi chú:</FormLabel>
                  <FormControl>
                    <Input type='text' placeholder='Nhập ghi chú...' {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button disabled={isSubmitting} type='submit' variant='auth' className='w-full'>
              {isSubmitting ? (
                <div className='w-[20px] h-[20px] border-2 border-white rounded-full animate-spin border-t-transparent' />
              ) : (
                'Xác nhận'
              )}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
});
AddPointDialog.displayName = 'AddPointDialog';

export default AddPointDialog;
