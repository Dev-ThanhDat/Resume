'use client';

import DetailTemplate from '@/components/Admin/Template/DetailTemplate';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import Image from 'next/image';
import { memo, useCallback, useState } from 'react';

const StatusBadge = ({ label, position, className }) => (
  <span
    className={`absolute top-0 ${position}-0 capitalize font-semibold text-[10px] px-2 py-[2px] rounded-tr-lg rounded-bl-lg ${className}`}
  >
    {label}
  </span>
);

const TemplateItemDeleted = ({ data, clickDelete }) => {
  const [open, setOpen] = useState(false);

  const handleConfirmDelete = useCallback(() => {
    clickDelete?.(data?.id);
    setOpen(false);
  }, [clickDelete, data?.id]);

  return (
    <Card className='relative p-5 bg-white group'>
      <CardContent className='flex flex-col h-full p-0'>
        {data?.is_deleted && <StatusBadge label='Đã xóa' position='left' className='text-white bg-deleted' />}
        {data?.is_blocked && <StatusBadge label='Đã chặn' position='right' className='text-white bg-blocked' />}

        <div className='relative mb-3 overflow-hidden rounded-lg'>
          <div className='absolute inset-0 z-10 flex items-center justify-center text-white transition-opacity duration-500 rounded-lg opacity-0 bg-black/30 group-hover:opacity-100'>
            <DetailTemplate data={data} />
          </div>
          <Image
            src={`${process.env.NEXT_PUBLIC_API_ENDPOINT}/uploads/${data?.preview_url}`}
            alt='Hình ảnh mẫu resume'
            width={488}
            height={692}
            className='object-cover w-full'
            loading='lazy'
          />
        </div>

        <div className='flex flex-col mt-auto'>
          <h3 className='text-xl font-medium capitalize truncate'>{data?.title}</h3>
          <div className='flex items-center gap-3 my-2'>
            <p className='px-2 text-[12px] capitalize bg-[#d5dde7] rounded-full'>{data?.category?.name}</p>
            <p className='px-2 text-[12px] capitalize bg-[#d5dde7] rounded-full'>{data?.level?.name}</p>
          </div>

          <AlertDialog open={open} onOpenChange={setOpen}>
            <AlertDialogTrigger asChild>
              <Button variant='destructive' className='w-full capitalize text-[12px]'>
                Xóa vĩnh viễn
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Xác nhận xóa vĩnh viễn</AlertDialogTitle>
                <AlertDialogDescription>
                  Hành động này không thể hoàn tác. Bạn có chắc chắn muốn xóa mẫu này vĩnh viễn?
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Hủy</AlertDialogCancel>
                <AlertDialogAction onClick={handleConfirmDelete}>Xác nhận</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </CardContent>
    </Card>
  );
};

export default memo(TemplateItemDeleted);
