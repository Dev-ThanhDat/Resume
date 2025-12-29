'use client';

import { signIn } from '@/apis/axios';
import AuthFormWrapper from '@/components/Auth/AuthFormWrapper';
import PasswordField from '@/components/Auth/PasswordField';
import { Button } from '@/components/ui/button';
import { Form, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { toastSuccess } from '@/hooks/useToast';
import { setUser } from '@/redux/slices/userInfoSlice';
import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { useDispatch } from 'react-redux';
import { z } from 'zod';

const FormSchema = z.object({
  email: z.email('Email không hợp lệ'),
  password: z.string().min(8, 'Mật khẩu phải có ít nhất 8 ký tự'),
});

export default function SignInForm() {
  const router = useRouter();
  const dispatch = useDispatch();

  const {
    handleSubmit,
    control,
    reset,
    formState: { isSubmitting },
    ...rest
  } = useForm({
    resolver: zodResolver(FormSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (data) => {
    const { email, password } = data;
    const response = await signIn(email, password);
    if (response.success) {
      dispatch(setUser(response.user));
      localStorage.setItem('msrAccessToken', response.accessToken);
      router.push('/');
      toastSuccess(response.message);
      reset();
    }
  };

  return (
    <AuthFormWrapper
      title='Đăng nhập'
      description='Nhập email và mật khẩu của bạn để đăng nhập'
      footer={
        <>
          <p>Bạn chưa có tài khoản?</p>
          <Link href='/dang-ky' className='capitalize transition-all text-green-308e hover:opacity-90'>
            Đăng ký
          </Link>
        </>
      }
    >
      <Form {...rest}>
        <form onSubmit={handleSubmit(onSubmit)} className='space-y-[17px]'>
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
              'Đăng nhập'
            )}
          </Button>
        </form>
      </Form>
    </AuthFormWrapper>
  );
}
