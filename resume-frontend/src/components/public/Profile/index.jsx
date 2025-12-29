'use client';

import { logOut, resetPassword, updateUser } from '@/apis/axios';
import RoleUser from '@/components/Admin/Users/RoleUser';
import PasswordField from '@/components/Auth/PasswordField';
import UploadImageAvatar from '@/components/public/Profile/UploadImageAvatar';
import ProfileSkeleton from '@/components/Skeleton/ProfileSkeleton';
import { AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { toastSuccess } from '@/hooks/useToast';
import { getDetailAUser } from '@/redux/actions/userAction';
import { clearUser } from '@/redux/slices/userInfoSlice';
import { zodResolver } from '@hookform/resolvers/zod';
import { Avatar } from '@radix-ui/react-avatar';
import { Calendar, KeyRound, Mail, Phone, Settings } from 'lucide-react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { memo, useCallback, useEffect, useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import z from 'zod';

const formSchema = z.object({
  avatar_url: z
    .union([z.instanceof(File), z.string().nullable()])
    .refine(
      (file) =>
        file === null ||
        typeof file === 'string' ||
        ['image/jpeg', 'image/png', 'image/webp', 'image/jpg', 'image/gif'].includes(file.type),
      { message: 'Chỉ cho phép JPG, PNG, GIF, WEBP' },
    )
    .refine((file) => file === null || typeof file === 'string' || file.size <= 2 * 1024 * 1024, {
      message: 'Kích thước ảnh tối đa là 2MB',
    }),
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
});

const passwordSchema = z
  .object({
    oldPassword: z.string().min(8, 'Mật khẩu cũ tối thiểu 8 ký tự'),

    newPassword: z
      .string()
      .regex(/[A-Z]/, 'Mật khẩu mới phải chứa ít nhất 1 chữ in hoa')
      .regex(/[a-z]/, 'Mật khẩu mới phải chứa ít nhất 1 chữ thường')
      .regex(/[0-9]/, 'Mật khẩu mới phải chứa ít nhất 1 chữ số')
      .regex(/[^A-Za-z0-9]/, 'Mật khẩu mới phải chứa ít nhất 1 ký tự đặc biệt')
      .min(8, 'Mật khẩu mới phải có ít nhất 8 ký tự'),

    confirmPassword: z.string().min(8, 'Xác nhận mật khẩu tối thiểu 8 ký tự'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Mật khẩu xác nhận không khớp',
    path: ['confirmPassword'],
  });

const defaultValues = {
  username: '',
  phone: '',
  avatar_url: null,
};

const appendFormData = (formData, data) => {
  Object.entries(data).forEach(([key, value]) => {
    if (value === null || value === undefined) return;
    if (value instanceof File) {
      formData.append(key, value);
    } else {
      formData.append(key, String(value));
    }
  });
};

const formatDate = (dateStr) => {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('vi-VI');
};

const UserStats = memo(({ stats }) => (
  <div className='flex items-center py-5 mx-auto border-t w-fit'>
    {stats.map((s, idx) => (
      <div key={idx} className='px-5 text-[12px] flex items-center flex-col [&:not(:last-child)]:border-r'>
        <p className='font-bold text-black-2828'>{s.value || 0}</p>
        <p className='font-semibold text-gray-500 capitalize'>{s.label}</p>
      </div>
    ))}
  </div>
));
UserStats.displayName = 'UserStats';

const UserInfo = memo(({ data }) => (
  <div className='grid items-center grid-cols-3 gap-5 mt-5'>
    <div className='flex items-center justify-around gap-5 text-[12px]'>
      <div>
        <div className='flex items-center gap-2 font-semibold text-black-2828'>
          <Mail size={15} /> Email
        </div>
        <p>{data?.email}</p>
      </div>

      <div>
        <div className='flex items-center gap-2 font-semibold text-black-2828'>
          <Calendar size={15} /> Ngày tham gia
        </div>
        <p>{formatDate(data?.created_at)}</p>
      </div>
    </div>

    <div>
      <h2 className='text-xl font-bold text-center capitalize text-black-2828'>{data?.username}</h2>
      <RoleUser role={data?.role} />
    </div>

    <div className='flex items-center justify-around gap-5 text-[12px]'>
      <div />
      <div>
        <div className='flex items-center gap-2 font-semibold text-black-2828'>
          <Phone size={15} /> Số điện thoại
        </div>
        <p>{data?.phone}</p>
      </div>
    </div>
  </div>
));
UserInfo.displayName = 'UserInfo';

const ProfileUser = () => {
  const dispatch = useDispatch();
  const router = useRouter();
  const { detailUser, loadingDetailUser } = useSelector((state) => state.user);
  const data = detailUser?.user;
  const [open, setOpen] = useState(false);
  const [openPass, setOpenPass] = useState(false);

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues,
  });

  const {
    handleSubmit,
    control,
    reset,
    formState: { isSubmitting, errors },
  } = form;

  const passwordForm = useForm({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      oldPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });
  const {
    handleSubmit: handlePasswordSubmit,
    control: controlPassword,
    reset: resetPasswordForm,
    formState: { isSubmitting: isSubmittingPassword, errors: passwordErrors },
  } = passwordForm;

  useEffect(() => {
    dispatch(getDetailAUser());
  }, [dispatch]);

  useEffect(() => {
    if (data) {
      reset({
        username: data.username,
        phone: data.phone,
        avatar_url: data.avatar_url,
      });
    }
  }, [data, reset]);

  const handleClose = useCallback(() => {
    setOpen(false);
    if (data) {
      reset({
        username: data.username,
        phone: data.phone,
        avatar_url: data.avatar_url,
      });
    }
  }, [data, reset]);

  const handleLogOut = async () => {
    const response = await logOut();
    if (response.success) {
      dispatch(clearUser());
      router.push('/');
    }
  };

  const onSubmitPassword = useCallback(async (values) => {
    const { oldPassword, newPassword, confirmPassword } = values;
    const response = await resetPassword(oldPassword, newPassword, confirmPassword);
    if (response.success) {
      toastSuccess(response.message);
      setOpenPass(false);
      handleLogOut();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onSubmit = useCallback(
    async (values) => {
      const formData = new FormData();
      appendFormData(formData, values);

      const res = await updateUser(formData);
      if (res.success) {
        toastSuccess(res.message);
        dispatch(getDetailAUser());
        handleClose();
      }
    },
    [dispatch, handleClose],
  );

  const avatarFallback = useMemo(() => data?.username?.[0]?.toUpperCase() || '', [data?.username]);

  const stats = useMemo(
    () => [
      { label: 'Mẫu đã tạo', value: data?._count?.resumes },
      { label: 'Mẫu yêu thích', value: data?._count?.favorite_templates },
      { label: 'Mẫu đã mua', value: data?._count?.payments },
      ...(data?.role === 'collaborator' ? [{ label: 'Mẫu đăng ký', value: data?._count?.templates }] : []),
    ],
    [data],
  );

  if (loadingDetailUser) {
    return <ProfileSkeleton />;
  }

  return (
    <div>
      <h2 className='py-5 text-2xl font-semibold capitalize text-black-2828'>Thông tin Cá nhân</h2>

      <div className='overflow-hidden bg-white rounded-xl'>
        <div className='relative'>
          <Dialog
            open={openPass}
            onOpenChange={(isOpen) => {
              setOpenPass(isOpen);
              if (!isOpen && data) {
                resetPasswordForm();
              }
            }}
          >
            <TooltipProvider delayDuration={100}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <DialogTrigger asChild>
                    <Button variant='outline' size='icon' className='absolute top-5 left-5'>
                      <KeyRound />
                    </Button>
                  </DialogTrigger>
                </TooltipTrigger>
                <TooltipContent className='text-[10px] capitalize'>Đổi mật khẩu</TooltipContent>
              </Tooltip>
            </TooltipProvider>
            <DialogContent className='md:max-w-[425px]'>
              <DialogHeader>
                <DialogTitle className='text-2xl font-semibold capitalize text-black-2828'>Đổi mật khẩu</DialogTitle>
                <DialogDescription className='text-[12px]'>
                  Nhập mật khẩu người dùng và nhấn cập nhật.
                </DialogDescription>
              </DialogHeader>

              <Form {...passwordForm}>
                <form onSubmit={handlePasswordSubmit(onSubmitPassword)} className='space-y-[17px]'>
                  <FormField
                    control={controlPassword}
                    name='oldPassword'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Mật khẩu cũ:</FormLabel>
                        <FormControl>
                          <PasswordField field={field} placeholder='Nhập mật khẩu cũ...' />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={controlPassword}
                    name='newPassword'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Mật khẩu mới:</FormLabel>
                        <FormControl>
                          <PasswordField field={field} placeholder='Nhập mật khẩu mới...' />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={controlPassword}
                    name='confirmPassword'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Xác nhận mật khẩu:</FormLabel>
                        <FormControl>
                          <PasswordField field={field} placeholder='Nhập lại mật khẩu mới...' />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Button disabled={isSubmittingPassword} type='submit' variant='auth' className='w-full'>
                    {isSubmittingPassword ? (
                      <div className='w-[20px] h-[20px] border-2 border-white rounded-full animate-spin border-t-transparent' />
                    ) : (
                      'Đổi mật khẩu'
                    )}
                  </Button>
                </form>
              </Form>
            </DialogContent>
          </Dialog>

          <Dialog
            open={open}
            onOpenChange={(isOpen) => {
              setOpen(isOpen);
              if (!isOpen && data) {
                reset({
                  username: data.username,
                  phone: data.phone,
                  avatar_url: data.avatar_url,
                });
              }
            }}
          >
            <TooltipProvider delayDuration={100}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <DialogTrigger asChild>
                    <Button variant='outline' size='icon' className='absolute top-5 right-5'>
                      <Settings />
                    </Button>
                  </DialogTrigger>
                </TooltipTrigger>
                <TooltipContent className='text-[10px] capitalize'>Cập nhật thông tin</TooltipContent>
              </Tooltip>
            </TooltipProvider>
            <DialogContent className='md:max-w-[425px]'>
              <DialogHeader>
                <DialogTitle className='text-2xl font-semibold capitalize text-black-2828'>
                  Cập nhật người dùng
                </DialogTitle>
                <DialogDescription className='text-[12px]'>
                  Nhập thông tin người dùng và nhấn cập nhật.
                </DialogDescription>
              </DialogHeader>

              <Form {...form}>
                <form onSubmit={handleSubmit(onSubmit)} className='space-y-[17px]'>
                  <Controller
                    name='avatar_url'
                    control={control}
                    render={({ field }) => <UploadImageAvatar field={field} error={errors.avatar_url} />}
                  />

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

                  <Button disabled={isSubmitting} type='submit' variant='auth' className='w-full'>
                    {isSubmitting ? (
                      <div className='w-[20px] h-[20px] border-2 border-white rounded-full animate-spin border-t-transparent' />
                    ) : (
                      'Cập nhật'
                    )}
                  </Button>
                </form>
              </Form>
            </DialogContent>
          </Dialog>

          <Image
            alt='Hình bìa của người dùng'
            src='/images/landing-bg.png'
            width={1920}
            height={1080}
            quality={100}
            className='block w-full max-h-[270px] h-full'
          />
          <div className='p-[2px] w-fit absolute bottom-0 left-2/4 -translate-x-2/4 border rounded-full bg-user'>
            <Avatar className='w-[120px] h-[120px] flex items-center justify-center bg-white rounded-full p-[5px] overflow-hidden'>
              <AvatarImage
                src={`${process.env.NEXT_PUBLIC_API_ENDPOINT}/uploads/${data?.avatar_url}`}
                className='object-cover w-full h-full rounded-full'
              />
              <AvatarFallback className='text-4xl font-bold'>{avatarFallback}</AvatarFallback>
            </Avatar>
          </div>
        </div>

        <UserInfo data={data} />

        <div className='flex items-center justify-center py-5 mt-5 border-t'>
          <div className='flex flex-col items-center'>
            <p className='font-bold text-black capitalize'>Tổng điểm</p>
            <p className='text-2xl font-semibold text-orange-fa4b'>{data?.point_balance || 0}</p>
          </div>
        </div>

        <UserStats stats={stats} />
      </div>
    </div>
  );
};

export default ProfileUser;
