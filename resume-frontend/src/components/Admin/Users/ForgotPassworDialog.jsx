'use client';

import { forgotPassword } from '@/apis/axios';
import PasswordField from '@/components/Auth/PasswordField';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTrigger } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { toastSuccess } from '@/hooks/useToast';
import { zodResolver } from '@hookform/resolvers/zod';
import { DialogDescription, DialogTitle } from '@radix-ui/react-dialog';
import { memo, useCallback, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

const FormSchema = z.object({
  phone: z
    .string()
    .min(9, 'Số điện thoại phải có ít nhất 9 chữ số')
    .max(15, 'Số điện thoại không được quá 15 chữ số')
    .regex(/^[0-9]+$/, 'Số điện thoại chỉ được chứa số'),
  email: z.email('Email không hợp lệ'),
  new_password: z
    .string()
    .min(8, 'Mật khẩu phải có ít nhất 8 ký tự')
    .regex(/[A-Z]/, 'Mật khẩu phải chứa ít nhất 1 chữ in hoa')
    .regex(/[a-z]/, 'Mật khẩu phải chứa ít nhất 1 chữ thường')
    .regex(/[0-9]/, 'Mật khẩu phải chứa ít nhất 1 chữ số')
    .regex(/[^A-Za-z0-9]/, 'Mật khẩu phải chứa ít nhất 1 ký tự đặc biệt'),
});

const ForgotPasswordDialog = () => {
  const [open, setOpen] = useState(false);

  const {
    reset,
    handleSubmit,
    control,
    formState: { isSubmitting },
    ...rest
  } = useForm({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      phone: '',
      email: '',
      new_password: '',
    },
  });

  const onSubmit = useCallback(
    async (data) => {
      const { phone, email, new_password } = data;
      const response = await forgotPassword(email, phone, new_password);
      if (response.success) {
        reset();
        setOpen(false);
        toastSuccess(response.message);
      }
    },
    [reset],
  );

  useEffect(() => {
    if (open) {
      reset();
    }
  }, [open, reset]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className='transition-all text-[12px] capitalize bg-cyan-500 hover:bg-cyan-500 hover:bg-opacity-90'>
          Quên mật khẩu
        </Button>
      </DialogTrigger>

      <DialogContent className='md:max-w-[425px]'>
        <DialogHeader>
          <DialogTitle className='text-2xl font-semibold capitalize text-black-2828'>Quên mật khẩu</DialogTitle>
          <DialogDescription className='text-[12px]'>
            Nhập thông tin và mật khẩu mới, sau đó nhấn Xác nhận.
          </DialogDescription>
        </DialogHeader>

        <Form {...rest}>
          <form onSubmit={handleSubmit(onSubmit)} className='space-y-[17px]'>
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
              name='email'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email:</FormLabel>
                  <FormControl>
                    <Input placeholder='Vui lòng nhập email...' {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={control}
              name='new_password'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Mật khẩu mới:</FormLabel>
                  <PasswordField field={field} />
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
};

export default memo(ForgotPasswordDialog);
