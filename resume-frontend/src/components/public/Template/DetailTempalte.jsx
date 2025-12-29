'use client';

import { createResume } from '@/apis/axios';
import DetailTemplateSkeleton from '@/components/Skeleton/DetailTemplateSkeleton';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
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
import { toastSuccess } from '@/hooks/useToast';
import { getDetailTemplateBySlug } from '@/redux/actions/templateAction';
import { formatCurrencyVND } from '@/utils/formatCurrencyVND';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowBigLeftDash, Award, LoaderPinwheel } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { memo, useCallback, useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { shallowEqual, useDispatch, useSelector } from 'react-redux';
import { z } from 'zod';

export const formSchema = z.object({
  title: z.string().min(3, 'Tên resume phải có ít nhất 3 ký tự').trim(),
});

const defaultValues = {
  title: '',
};

/* ---------------- Badge ---------------- */
const Badge = memo(({ children, className = '' }) => (
  <p className={`w-fit px-2 text-[12px] capitalize rounded-full ${className}`}>{children}</p>
));
Badge.displayName = 'Badge';

/* ---------------- TemplateStats ---------------- */
const TemplateStats = memo(({ sold, likes, create }) => {
  const stats = useMemo(
    () => [
      { label: 'Đã bán', value: sold },
      { label: 'Lượt thích', value: likes },
      { label: 'Đã tạo', value: create },
    ],
    [sold, likes, create],
  );

  return (
    <div className='flex items-center justify-center py-5 mx-auto border-b'>
      {stats.map((item, i) => (
        <div key={i} className='px-3 md:px-5 text-[12px] flex items-center flex-col [&:not(:last-child)]:border-r'>
          <p className='font-bold text-black-2828'>{item.value || 0}</p>
          <p className='font-semibold text-gray-500 capitalize'>{item.label}</p>
        </div>
      ))}
    </div>
  );
});
TemplateStats.displayName = 'TemplateStats';

/* ---------------- BuyWithPointDialog ---------------- */
const BuyWithPointDialog = memo(({ userData, template }) => (
  <AlertDialog>
    <AlertDialogTrigger asChild>
      <Button className='w-full text-white transition rounded-lg bg-deleted hover:opacity-90'>Mua bằng Điểm</Button>
    </AlertDialogTrigger>
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>Thông tin mua bằng Điểm</AlertDialogTitle>
      </AlertDialogHeader>

      <div className='flex flex-col w-full gap-4 p-4 bg-white border border-gray-100 shadow-sm md:flex-row rounded-2xl'>
        <div className='flex items-center flex-1 gap-3'>
          <Avatar className='w-10 h-10 rounded-full'>
            <AvatarImage src={userData?.avatar} alt={userData?.username} />
            <AvatarFallback>{userData?.username?.charAt(0).toUpperCase()}</AvatarFallback>
          </Avatar>
          <div className='flex flex-col'>
            <span className='text-base font-semibold truncate text-green-308e'>{userData?.username}</span>
            <span className='text-xs text-gray-500 truncate'>{userData?.email}</span>
            <div className='flex items-center gap-1 mt-1 text-[13px] text-gray-600'>
              <span>Điểm bạn còn:</span>
              <span className='font-semibold text-red-500'>
                {formatCurrencyVND(userData?.point_balance, false) || 0} Điểm
              </span>
            </div>
          </div>
        </div>

        <div className='flex flex-col items-center justify-center px-3 py-2 bg-gray-50 rounded-xl'>
          <span className='text-sm text-gray-600 capitalize'>Giá Điểm của mẫu</span>
          <span className='text-lg font-bold text-red-500'>
            {formatCurrencyVND(template?.point_price, false) || 0} Điểm
          </span>
        </div>
      </div>

      <AlertDialogFooter>
        <AlertDialogCancel>Đóng</AlertDialogCancel>
        <AlertDialogAction>Xác nhận mua</AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
));
BuyWithPointDialog.displayName = 'BuyWithPointDialog';

const DetailTemplate = ({ slug }) => {
  const dispatch = useDispatch();
  const router = useRouter();

  const { template, loading, userData } = useSelector(
    (state) => ({
      template: state.template.detailTemplateBySlug?.template,
      loading: state.template.loadingDetailTemplateBySlug,
      userData: state.userInfo.userData,
    }),
    shallowEqual,
  );

  const [openTransfer, setOpenTransfer] = useState(false);
  const [openThanks, setOpenThanks] = useState(false);
  const [openCreateDialog, setOpenCreateDialog] = useState(false);

  const form = useForm({ resolver: zodResolver(formSchema), defaultValues });
  const { handleSubmit, control, reset, formState } = form;

  useEffect(() => {
    dispatch(getDetailTemplateBySlug({ slug, userId: userData?.id }));
  }, [dispatch, slug, userData?.id]);

  const [imgSrc, setImgSrc] = useState(template?.preview_url || '/images/not-found-template.png');
  useEffect(() => {
    setImgSrc(template?.preview_url || '/images/not-found-template.png');
  }, [template?.preview_url]);

  const handleTransferDone = useCallback(() => {
    setOpenTransfer(false);
    setTimeout(() => setOpenThanks(true), 200);
  }, []);

  const onSubmit = useCallback(
    async (data) => {
      const { title } = data;
      const response = await createResume({ title: title, template_id: template?.id });
      if (response.success) {
        reset();
        setOpenCreateDialog(false);
        router.push('/quan-ly-resume');
        toastSuccess(response.message);
      }
    },
    [dispatch, reset, template],
  );

  if (loading || !template) return <DetailTemplateSkeleton />;

  return (
    <div>
      <Link
        href='/'
        className='flex items-center gap-1 mb-2 transition-all w-fit text-green-308e hover:text-orange-f265 hover:underline'
      >
        <ArrowBigLeftDash size={15} /> Trang chủ
      </Link>

      <h2 className='mb-5 text-2xl font-semibold capitalize text-black-2828'>{template?.title}</h2>

      <div className='flex flex-col items-start gap-5 md:flex-row'>
        <div className='md:max-w-[336px] w-full bg-white p-[15px] rounded-lg'>
          {template?.is_free ? (
            <Badge className='flex items-center gap-1 mx-auto text-white bg-orange-f265'>
              <LoaderPinwheel size={13} /> Miễn phí
            </Badge>
          ) : (
            <Badge className='flex items-center gap-1 mx-auto text-white bg-green-308e'>
              <Award size={13} /> Mất phí
            </Badge>
          )}

          <TemplateStats sold={template?.sold} likes={template?.total_likes} create={template?.used_by_count} />

          <div className='flex items-center justify-center gap-2 mt-2'>
            <Badge className='bg-[#d5dde7]'>{template?.category?.name}</Badge>
            <Badge className='bg-[#d5dde7]'>{template?.level?.name}</Badge>
          </div>

          <div className='mt-3'>
            {template?.owned ? (
              <Link href={'/quan-ly-resume'}>
                <Button className='w-full text-white rounded-lg bg-cyan-500 hover:opacity-90'>
                  Tới quản lý Resume
                </Button>
              </Link>
            ) : template?.is_free ? (
              <Dialog
                open={openCreateDialog}
                onOpenChange={(isOpen) => {
                  setOpenCreateDialog(isOpen);
                  if (isOpen) reset();
                }}
              >
                <DialogTrigger asChild>
                  <Button className='w-full bg-orange-f265'>Tạo resume</Button>
                </DialogTrigger>
                <DialogContent className='md:max-w-[425px]'>
                  <DialogHeader>
                    <DialogTitle className='text-2xl font-semibold capitalize text-black-2828'>Tạo Resume</DialogTitle>
                    <DialogDescription className='text-[12px]'>Nhập tên Resume mới và nhấn Xác nhận.</DialogDescription>
                  </DialogHeader>

                  <Form {...form}>
                    <form onSubmit={handleSubmit(onSubmit)} className='space-y-[17px]'>
                      <FormField
                        control={control}
                        name='title'
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Tên Resume:</FormLabel>
                            <FormControl>
                              <Input placeholder='Vui lòng nhập tên resume...' {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <Button disabled={formState.isSubmitting} type='submit' variant='auth' className='w-full'>
                        {formState.isSubmitting ? (
                          <div className='w-[20px] h-[20px] border-2 border-white rounded-full animate-spin border-t-transparent' />
                        ) : (
                          'Tạo'
                        )}
                      </Button>
                    </form>
                  </Form>
                </DialogContent>
              </Dialog>
            ) : (
              <div className='space-y-3'>
                <div className='flex items-center justify-between'>
                  <span className='text-sm font-semibold'>Giá bằng Điểm</span>
                  <span className='font-semibold text-red-500'>
                    {formatCurrencyVND(template?.point_price, false) || 0} Điểm
                  </span>
                </div>
                <div className='flex items-center justify-between'>
                  <span className='text-sm font-semibold'>Giá chuyển khoản</span>
                  <span className='font-semibold text-red-500'>
                    {template.direct_price ? formatCurrencyVND(template.direct_price) : '—'}
                  </span>
                </div>

                <div className='flex flex-col items-center gap-2'>
                  <BuyWithPointDialog userData={userData} template={template} />

                  <AlertDialog open={openTransfer} onOpenChange={setOpenTransfer}>
                    <AlertDialogTrigger asChild>
                      <Button className='w-full text-white rounded-lg bg-green-308e hover:opacity-90'>
                        Chuyển khoản
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent className='lg:min-w-[60vw] w-full'>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Thông tin chuyển khoản</AlertDialogTitle>
                      </AlertDialogHeader>
                      <div className='flex flex-col items-start gap-5 lg:flex-row'>
                        <div className='flex flex-col w-full gap-1 lg:w-1/3 shrink-0'>
                          <Image
                            alt='Mã QR'
                            src={'/images/qr-code.jpg'}
                            height={515}
                            width={515}
                            className='object-cover block mx-auto w-[180px] h-[180px]'
                          />
                          <h2 className='text-xl font-bold text-center text-orange-fa4b'>Phạm Thành Đạt</h2>
                          <p>
                            Ngân hàng: <span className='font-semibold'>Vietcombank</span>
                          </p>
                          <p>
                            Số tài khoản: <span className='font-semibold'>0123456789</span>
                          </p>
                        </div>

                        <div className='flex flex-col flex-1 gap-1 shrink-0'>
                          <h2 className='text-lg font-semibold capitalize text-black-2828'>{template?.title}</h2>
                          {!template?.is_free && (
                            <Badge className='flex items-center gap-1 text-white bg-green-308e'>
                              <Award size={13} /> Mất phí
                            </Badge>
                          )}
                          <div className='flex items-center justify-between'>
                            <span className='text-sm text-gray-600'>Giá chuyển khoản:</span>
                            <span className='font-semibold text-red-500'>
                              {template.direct_price && formatCurrencyVND(template.direct_price)}
                            </span>
                          </div>

                          <div className='text-start'>
                            <p className='text-black'>Nội dung chuyển khoản:</p>
                            <p className='text-base text-center text-green-308e'>
                              {template?.template_code?.replaceAll('-', '')} - email - số điện thoại
                            </p>
                          </div>
                          <div className='text-start '>
                            <p>
                              <span className='text-black'>Ví dụ:</span> {template?.template_code?.replaceAll('-', '')}{' '}
                              - user@gmail.com - 0899464224
                            </p>
                          </div>
                          <div className='text-start'>
                            <p className='text-black'>Lưu ý:</p>
                            <p>- Email và số điện thoại phải đúng như lúc đã tạo tài khoản</p>
                            <p>- Do ngân hàng không ghi được @. Bắt buộc phải kết thúc bằng gmail.com</p>
                          </div>
                        </div>
                      </div>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Đóng</AlertDialogCancel>
                        <AlertDialogAction onClick={handleTransferDone}>Đã chuyển</AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>

                  <AlertDialog open={openThanks} onOpenChange={setOpenThanks}>
                    <AlertDialogContent className='min-w-[60vw] w-full'>
                      <AlertDialogHeader>
                        <AlertDialogTitle className='text-xl font-bold text-center capitalize md:text-2xl text-green-308e font-pacifico'>
                          Cảm ơn bạn đã thanh toán!
                        </AlertDialogTitle>
                        <p className='text-center capitalize'>Giao dịch của bạn đang được xác nhận</p>
                      </AlertDialogHeader>
                      <div className='flex flex-col items-center gap-5 md:flex-row'>
                        <Image
                          alt='Hình ảnh liên hệ'
                          src={'/images/unique.png'}
                          width={1042}
                          height={786}
                          className='object-cover w-2/4 h-auto shrink-0'
                        />
                        <div className='flex-1'>
                          <div className='flex flex-col gap-1'>
                            <p className='text-black'>Lưu ý:</p>
                            <p>
                              - Nếu sau 1 giờ (từ lúc chuyển) vẫn chưa xác nhận được mail thì vui lòng gửi mail:
                              thanhdatcntt20@gmail.com
                            </p>
                            <p>- Vui lòng kiểm tra cả Thư rác nhé.</p>
                          </div>
                        </div>
                      </div>
                      <AlertDialogFooter>
                        <AlertDialogAction onClick={() => setOpenThanks(false)}>Đóng</AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className='flex-1 p-5 bg-white rounded-xl'>
          <Image
            src={`${process.env.NEXT_PUBLIC_API_ENDPOINT}/uploads/${imgSrc}`}
            alt='Hình ảnh mẫu resume'
            width={1240}
            height={1755}
            priority
            className='block object-cover w-full h-auto'
            onError={() => setImgSrc('/images/not-found-template.png')}
          />
        </div>
      </div>
    </div>
  );
};

export default memo(DetailTemplate);
