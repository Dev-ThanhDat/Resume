'use client';

import DetailUser from '@/components/Admin/Users/DetailUser';
import RoleUser from '@/components/Admin/Users/RoleUser';
import TooltipActionUser from '@/components/Admin/Users/TooltipActionUser';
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
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@radix-ui/react-avatar';
import { Eye, Lock, LockKeyholeOpen } from 'lucide-react';
import { memo, useCallback, useState } from 'react';

const UserItemDeleted = ({ data, clickDelete }) => {
  const [open, setOpen] = useState(false);

  const handleConfirmDelete = useCallback(() => {
    clickDelete(data?.id);
    setOpen(false);
  }, [clickDelete, data?.id]);

  const deletedLabel = data?.is_deleted && (
    <span className='absolute top-2 left-2 capitalize font-semibold bg-deleted text-[10px] text-white px-2 py-[2px] rounded-tr-lg rounded-bl-lg'>
      Đã xóa
    </span>
  );

  const blockedLabel = data?.is_blocked && (
    <span className='absolute capitalize font-semibold top-2 right-2 bg-blocked text-[10px] px-2 py-[2px] rounded-tr-lg rounded-bl-lg'>
      Đã chặn
    </span>
  );

  const statusIcon = (
    <span
      className={`absolute bottom-0 flex items-center justify-center p-1 text-white border border-white rounded-full right-2 size-5 ${
        data?.is_blocked ? 'bg-red-500' : 'bg-green-308e'
      }`}
    >
      {data?.is_blocked ? <Lock size={15} /> : <LockKeyholeOpen size={15} />}
    </span>
  );

  return (
    <Card className="bg-[url('/images/bg-user.jpg')] hover:shadow-lg transition-all duration-300  bg-no-repeat relative">
      {deletedLabel}
      {blockedLabel}

      <CardHeader className='flex flex-col items-center'>
        <div className='p-[2px] border rounded-full bg-user relative'>
          <Avatar className='w-[82px] flex overflow-hidden items-center justify-center h-[82px] bg-white rounded-full p-[5px]'>
            <AvatarImage
              src={`${process.env.NEXT_PUBLIC_API_ENDPOINT}/uploads/${data?.avatar_url}`}
              className='object-cover w-full h-full rounded-full'
            />
            <AvatarFallback className='text-xl font-bold'>{data?.username?.charAt(0).toUpperCase()}</AvatarFallback>
          </Avatar>
          {statusIcon}
        </div>
      </CardHeader>

      <CardContent>
        <h2 className='font-bold text-center capitalize'>{data?.username}</h2>
        <p className='text-center text-[12px] text-gray-400 truncate'>{data?.email}</p>
        <RoleUser role={data?.role} />
      </CardContent>

      <CardFooter className='flex flex-col gap-3'>
        <TooltipActionUser
          showDrawer
          activeIcon={Eye}
          activeLabel='Chi tiết'
          drawerContent={<DetailUser data={data} />}
        />
        <p className='text-center truncate text-green-308e'>{new Date(data?.deleted_at).toLocaleString('vi-VI')}</p>
        <AlertDialog open={open} onOpenChange={setOpen}>
          <AlertDialogTrigger asChild>
            <Button className='w-full capitalize text-[12px] bg-red-500 hover:bg-opacity-90'>Xóa vĩnh viễn</Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Xác nhận xóa vĩnh viễn</AlertDialogTitle>
              <AlertDialogDescription>
                Hành động này không thể hoàn tác. Bạn có chắc chắn muốn xóa người dùng này vĩnh viễn?
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Hủy</AlertDialogCancel>
              <AlertDialogAction onClick={handleConfirmDelete}>Xác nhận</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </CardFooter>
    </Card>
  );
};

export default memo(UserItemDeleted);
