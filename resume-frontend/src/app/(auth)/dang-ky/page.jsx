'use client';

import { signUp } from '@/apis/axios';
import AuthFormWrapper from '@/components/Auth/AuthFormWrapper';
import PasswordField from '@/components/Auth/PasswordField';
import { Button } from '@/components/ui/button';
import { Form, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { toastSuccess } from '@/hooks/useToast';
import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

const FormSchema = z.object({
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
  email: z.string().email('Email không hợp lệ'),
  password: z
    .string()
    .min(8, 'Mật khẩu phải có ít nhất 8 ký tự')
    .regex(/[A-Z]/, 'Mật khẩu phải chứa ít nhất 1 chữ in hoa')
    .regex(/[a-z]/, 'Mật khẩu phải chứa ít nhất 1 chữ thường')
    .regex(/[0-9]/, 'Mật khẩu phải chứa ít nhất 1 chữ số')
    .regex(/[^A-Za-z0-9]/, 'Mật khẩu phải chứa ít nhất 1 ký tự đặc biệt'),
});

export default function SignUp() {
  const router = useRouter();

  const {
    reset,
    handleSubmit,
    control,
    formState: { isSubmitting },
    ...rest
  } = useForm({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      username: '',
      phone: '',
      email: '',
      password: '',
    },
  });

  const onSubmit = async (data) => {
    const { username, phone, email, password } = data;
    const response = await signUp(username, phone, email, password);
    if (response.success) {
      router.push('/dang-nhap');
      reset();
      toastSuccess(response.message);
    }
  };

  return (
    <AuthFormWrapper
      title='Đăng ký'
      description='Nhập chi tiết cá nhân của bạn để tạo tài khoản'
      footer={
        <>
          <p>Bạn đã có tài khoản?</p>
          <Link href='/dang-nhap' className='capitalize transition-all text-green-308e hover:opacity-90'>
            Đăng nhập
          </Link>
        </>
      }
    >
      <Form {...rest}>
        <form onSubmit={handleSubmit(onSubmit)} className='space-y-[17px]'>
          <FormField
            control={control}
            name='username'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Tên người dùng:</FormLabel>
                <Input placeholder='Vui lòng nhập tên người dùng...' {...field} />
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
                <Input placeholder='Vui lòng nhập số điện thoại...' {...field} />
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
                <Input placeholder='Vui lòng nhập email...' {...field} />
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

          <Button disabled={isSubmitting} type='submit' variant='auth'>
            {isSubmitting ? (
              <div className='w-[20px] h-[20px] border-2 border-white rounded-full animate-spin border-t-transparent' />
            ) : (
              'Đăng ký'
            )}
          </Button>
        </form>
      </Form>
    </AuthFormWrapper>
  );
}
