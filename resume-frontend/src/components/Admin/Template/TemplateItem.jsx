import DetailTemplate from '@/components/Admin/Template/DetailTemplate';
import TooltipActionTemplate from '@/components/Admin/Template/TooltipActionTemplate';
import { Card, CardContent } from '@/components/ui/card';
import { Award, LoaderPinwheel, LockKeyhole, LockKeyholeOpen, Trash, Trash2 } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { memo } from 'react';

const Badge = ({ children, className = '' }) => (
  <p className={`w-fit px-2 text-[12px] capitalize rounded-full ${className}`}>{children}</p>
);

const TemplateItem = ({ data, clickBlock, clickDelete }) => {
  return (
    <Card className='relative p-5 bg-white group'>
      <CardContent className='flex flex-col h-full p-0'>
        {data?.is_deleted && (
          <span className='absolute top-0 left-0 px-2 py-[2px] text-[10px] font-semibold text-white capitalize bg-deleted rounded-tr-lg rounded-bl-lg'>
            Đã xóa
          </span>
        )}
        {data?.is_blocked && (
          <span className='absolute top-0 right-0 px-1 py-[2px] text-[10px] font-semibold capitalize bg-blocked rounded-tr-lg rounded-bl-lg'>
            Đã chặn
          </span>
        )}

        <div className='relative mb-3 overflow-hidden rounded-lg'>
          <div className='absolute inset-0 z-10 flex items-center justify-center text-white transition-opacity duration-300 rounded-lg opacity-0 pointer-events-none bg-black/30 group-hover:opacity-100 group-hover:pointer-events-auto'>
            <DetailTemplate data={data} />
          </div>
          <Image
            src={`${process.env.NEXT_PUBLIC_API_ENDPOINT}/uploads/${data?.preview_url}`}
            alt='Hình ảnh mẫu resume'
            width={488}
            height={692}
            priority
            className='object-cover w-full h-auto'
          />
        </div>

        <div className='flex flex-col mt-auto'>
          <h3 className='text-xl font-medium capitalize truncate'>{data?.title}</h3>

          <div className='flex items-center gap-2 mt-2'>
            <Badge className='bg-[#d5dde7]'>{data?.category.name}</Badge>
            <Badge className='bg-[#d5dde7]'>{data?.level.name}</Badge>
          </div>

          {data?.is_free ? (
            <Badge className='flex items-center gap-1 mx-auto mt-2 text-white bg-orange-f265'>
              <LoaderPinwheel size={13} /> Miễn phí
            </Badge>
          ) : (
            <Badge className='flex items-center gap-1 mx-auto mt-2 text-white bg-green-308e'>
              <Award size={13} /> Mất phí
            </Badge>
          )}

          <div className='flex items-center justify-between mt-2'>
            <TooltipActionTemplate
              onClick={() => clickDelete(data?.id)}
              isActive={data?.is_deleted}
              activeIcon={Trash2}
              inactiveIcon={Trash}
              activeLabel='Khôi phục'
              inactiveLabel='Xóa'
              activeColor='text-red-500'
              hoverActiveColor='hover:bg-red-500 hover:text-white'
              confirmTitle={data?.is_deleted ? 'Xác nhận khôi phục' : 'Xác nhận xóa'}
              confirmDescription={
                data?.is_deleted ? 'Bạn có chắc muốn khôi phục mẫu này?' : 'Bạn có chắc muốn xóa mẫu này?'
              }
            />

            <Link
              href={`/quan-tri/mau-resume/sua-mau/${data?.id}`}
              className='px-2 text-[12px] text-white transition-all rounded-full bg-orange-f265 hover:bg-opacity-90'
            >
              Sửa
            </Link>

            <TooltipActionTemplate
              onClick={() => clickBlock(data?.id)}
              isActive={data?.is_blocked}
              activeIcon={LockKeyholeOpen}
              inactiveIcon={LockKeyhole}
              activeLabel='Bỏ chặn'
              inactiveLabel='Chặn'
              activeColor='text-cyan-500'
              hoverActiveColor='hover:bg-cyan-500 hover:text-white'
              confirmTitle={data?.is_blocked ? 'Xác nhận bỏ chặn' : 'Xác nhận chặn'}
              confirmDescription={
                data?.is_blocked ? 'Bạn có chắc muốn bỏ chặn mẫu này?' : 'Bạn có chắc muốn chặn mẫu này?'
              }
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default memo(TemplateItem);
