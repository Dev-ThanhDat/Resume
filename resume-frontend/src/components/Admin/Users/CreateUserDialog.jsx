'use client';

import { createUser } from '@/apis/axios';
import PasswordField from '@/components/Auth/PasswordField';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTrigger } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toastSuccess } from '@/hooks/useToast';
import { getUserList } from '@/redux/actions/userAction';
import { zodResolver } from '@hookform/resolvers/zod';
import { DialogDescription, DialogTitle } from '@radix-ui/react-dialog';
import { Plus } from 'lucide-react';
import { memo, useCallback, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useDispatch } from 'react-redux';
import { z } from 'zod';

const formSchema = z.object({
  phone: z
    .string()
    .min(9, 'Số điện thoại phải có ít nhất 9 chữ số')
    .max(15, 'Số điện thoại không được quá 15 chữ số')
    .regex(/^[0-9]+$/, 'Số điện thoại chỉ được chứa số'),
  username: z
    .string()
    .min(3, 'Tên người dùng phải có ít nhất 3 ký tự')
    .max(30, 'Tên người dùng không được quá 30 ký tự')
    .trim()
    .regex(/^[\p{L}\p{N}_ ]+$/u, 'Tên người dùng chỉ được chứa chữ, số, dấu cách và dấu gạch dưới'),
  email: z.email('Email không hợp lệ'),
  password: z
    .string()
    .min(8, 'Mật khẩu phải có ít nhất 8 ký tự')
    .regex(/[A-Z]/, 'Mật khẩu phải chứa ít nhất 1 chữ in hoa')
    .regex(/[a-z]/, 'Mật khẩu phải chứa ít nhất 1 chữ thường')
    .regex(/[0-9]/, 'Mật khẩu phải chứa ít nhất 1 chữ số')
    .regex(/[^A-Za-z0-9]/, 'Mật khẩu phải chứa ít nhất 1 ký tự đặc biệt'),
  role: z.enum(['user', 'admin', 'collaborator'], { required_error: 'Vui lòng chọn vai trò' }),
});

const defaultValues = {
  username: '',
  phone: '',
  email: '',
  password: '',
  role: 'user',
};

const CreateUserDialog = () => {
  const dispatch = useDispatch();
  const [open, setOpen] = useState(false);

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues,
  });

  const {
    handleSubmit,
    control,
    reset,
    formState: { isSubmitting },
  } = form;

  const onSubmit = useCallback(
    async (data) => {
      const { username, phone, email, password, role } = data;
      const response = await createUser(username, phone, email, password, role);
      if (response.success) {
        reset(defaultValues);
        setOpen(false);
        dispatch(getUserList({ page: 1 }));
        toastSuccess(response.message);
      }
    },
    [dispatch, reset],
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant='alertOk'>
          <Plus />
          Thêm người dùng
        </Button>
      </DialogTrigger>
      <DialogContent className='md:max-w-[425px]'>
        <DialogHeader>
          <DialogTitle className='text-2xl font-semibold capitalize text-black-2828'>Thêm người dùng</DialogTitle>
          <DialogDescription className='text-[12px]'>Nhập thông tin người dùng mới và nhấn Xác nhận.</DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={handleSubmit(onSubmit)} className='space-y-[17px]'>
            <FormField
              control={control}
              name='username'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tên người dùng:</FormLabel>
                  <FormControl>
                    <Input placeholder='Vui lòng nhập tên người dùng...' {...field} />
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
              name='password'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Mật khẩu:</FormLabel>
                  <PasswordField field={field} />
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={control}
              name='role'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Vai trò:</FormLabel>
                  <FormControl>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger>
                        <SelectValue placeholder='Chọn vai trò' />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value='user'>Người dùng</SelectItem>
                        <SelectItem value='collaborator'>Cộng tác viên</SelectItem>
                        <SelectItem value='admin'>Quản trị</SelectItem>
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button disabled={isSubmitting} type='submit' variant='auth' className='w-full'>
              {isSubmitting ? (
                <div className='w-[20px] h-[20px] border-2 border-white rounded-full animate-spin border-t-transparent' />
              ) : (
                'Tạo'
              )}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default memo(CreateUserDialog);
