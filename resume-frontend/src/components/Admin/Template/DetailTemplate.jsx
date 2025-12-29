import RoleUser from '@/components/Admin/Users/RoleUser';
import { Button } from '@/components/ui/button';
import { Rating, RatingButton } from '@/components/ui/shadcn-io/rating';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { formatCurrencyVND } from '@/utils/formatCurrencyVND';
import { Award, LoaderPinwheel } from 'lucide-react';
import Image from 'next/image';
import { memo, useMemo } from 'react';

const DetailTemplate = ({ data }) => {
  const stars = useMemo(
    () =>
      Array.from({ length: 5 }).map((_, index) => <RatingButton className='text-yellow-500 leading-0' key={index} />),
    [],
  );

  const statusBadge = useMemo(() => {
    if (data?.is_deleted || data?.is_blocked) {
      return (
        <div className='flex items-center gap-3'>
          {data?.is_deleted && (
            <span className='capitalize font-semibold bg-deleted text-[10px] text-white px-2 py-[2px] rounded-tr-lg rounded-bl-lg'>
              Đã xóa
            </span>
          )}
          {data?.is_blocked && (
            <span className='capitalize font-semibold bg-blocked text-[10px] px-1 py-[2px] rounded-tr-lg rounded-bl-lg'>
              Đã chặn
            </span>
          )}
        </div>
      );
    }
    return null;
  }, [data?.is_deleted, data?.is_blocked]);

  const priceBadge = useMemo(() => {
    return data?.is_free ? (
      <span className='flex items-center gap-1 px-2 text-[12px] self-end text-white rounded-full w-fit leading-0 bg-orange-f265'>
        <LoaderPinwheel size={13} /> Miễn phí
      </span>
    ) : (
      <span className='flex items-center gap-1 px-2 text-[12px] self-end text-white rounded-full w-fit leading-0 bg-green-308e'>
        <Award size={13} /> Mất phí
      </span>
    );
  }, [data?.is_free]);

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          size='sm'
          className='text-[12px] text-orange-f265 bg-white px-2 py-1 rounded-md font-medium capitalize block hover:bg-orange-f265 w-fit hover:text-white transition-all'
        >
          Chi tiết
        </Button>
      </SheetTrigger>

      <SheetContent className='overflow-y-auto'>
        <SheetHeader>
          <div className='flex items-center gap-1 mt-2'>
            <span className='font-bold text-black-2828 shrink-0'>Được tạo bởi:</span>
            {data?.user ? (
              <div className='flex items-center gap-2'>
                <RoleUser className='!mt-0' role={data?.user.role} /> -
                <span className='text-sm'>{data?.user.email}</span>
              </div>
            ) : (
              <RoleUser role='admin' className='!mt-0' />
            )}
          </div>

          <SheetTitle>{data?.title}</SheetTitle>

          <p className='flex items-center gap-1'>
            <span className='font-bold text-black-2828'>Mã:</span>
            <span>{data?.template_code}</span>
          </p>

          <div className='flex items-center justify-between gap-3 mb-2'>
            {statusBadge}
            {priceBadge}
          </div>

          <p className='flex items-center gap-1'>
            <span className='font-bold text-black-2828'>Lượt thích:</span>
            <span>{data?.total_likes}</span>
          </p>

          <p className='flex items-center gap-1'>
            <span className='font-bold text-black-2828'>Lượt xem:</span>
            <span>{data?.view_count}</span>
          </p>

          <div className='flex items-center gap-2'>
            <Rating className={'leading-0'} defaultValue={Math.floor(data?.average_rating)} readOnly>
              {stars}
            </Rating>
            <p className='px-2 bg-gray-300 text-[13px] rounded-full'>{data?.average_rating}</p>
          </div>

          <div className='flex items-center gap-3 mt-2'>
            <p className='w-fit px-2 text-[12px] capitalize bg-[#d5dde7] rounded-full'>{data?.category.name}</p>
            <p className='w-fit px-2 text-[12px] capitalize bg-[#d5dde7] rounded-full'>{data?.level.name}</p>
          </div>

          {!data?.is_free && (
            <div>
              <p className='flex items-center gap-1'>
                <span className='font-bold text-black-2828'>Điểm:</span>
                <span className='text-red-500'>{formatCurrencyVND(data?.point_price, false)}</span>
              </p>
              <p className='flex items-center gap-1'>
                <span className='font-bold text-black-2828'>Tiền chuyển khoản:</span>
                <span className='text-cyan-500'>{formatCurrencyVND(data?.direct_price)}</span>
              </p>
            </div>
          )}

          {data?.sold > 0 && (
            <p className='flex items-center gap-1'>
              <span className='font-bold text-black-2828'>Đã bán:</span>
              <span className='text-cyan-500'>{data?.sold}</span>
            </p>
          )}

          <div className='relative overflow-hidden rounded-lg'>
            <Image
              src={`${process.env.NEXT_PUBLIC_API_ENDPOINT}/uploads/${data?.preview_url}`}
              alt='Hình ảnh mẫu resume'
              width={488}
              height={692}
              quality={100}
              className='object-cover w-full h-auto'
            />
          </div>
        </SheetHeader>
      </SheetContent>
    </Sheet>
  );
};

export default memo(DetailTemplate);
