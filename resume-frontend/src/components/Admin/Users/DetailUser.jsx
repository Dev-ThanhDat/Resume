import RoleUser from '@/components/Admin/Users/RoleUser';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { DrawerDescription } from '@/components/ui/drawer';
import Image from 'next/image';
import { memo, useMemo } from 'react';

const DetailUser = ({ data }) => {
  const avatarFallback = useMemo(() => data?.username?.charAt(0).toUpperCase() || '', [data?.username]);

  const statusBadges = useMemo(() => {
    const badges = [];
    if (data?.is_deleted) {
      badges.push(
        <span
          key='deleted'
          className='capitalize font-semibold bg-deleted text-[10px] text-white px-2 py-[2px] rounded-sm'
        >
          Đã xóa
        </span>,
      );
    }
    if (data?.is_blocked) {
      badges.push(
        <span
          key='blocked'
          className='capitalize font-semibold text-black-2828 bg-blocked text-[10px] px-2 py-[2px] rounded-sm'
        >
          Đã chặn
        </span>,
      );
    }
    return badges;
  }, [data?.is_deleted, data?.is_blocked]);

  return (
    <DrawerDescription className='pb-5'>
      <div className='w-full h-[35vh] relative'>
        <Image
          alt='Hình bìa của người dùng'
          src='/images/landing-bg.png'
          width={1920}
          height={1080}
          quality={100}
          className='block w-full h-full'
        />
        <div className='p-[2px] w-fit absolute bottom-0 left-2/4 -translate-x-2/4 border rounded-full bg-user'>
          <Avatar className='w-[120px] flex overflow-hidden items-center justify-center h-[120px] bg-white rounded-full p-[5px]'>
            <AvatarImage src={data?.avatar_url} className='object-cover w-full h-full rounded-full' />
            <AvatarFallback className='text-xl font-bold'>{avatarFallback}</AvatarFallback>
          </Avatar>
        </div>
      </div>
      <div className='mt-2'>
        <h2 className='font-bold text-center capitalize text-black-2828'>{data?.username}</h2>
        <p className='text-center text-[12px] text-gray-400 truncate'>{data?.email}</p>
        <RoleUser role={data?.role} />
        {statusBadges.length > 0 && <div className='flex justify-center gap-3 mt-3'>{statusBadges}</div>}
      </div>
    </DrawerDescription>
  );
};

export default memo(DetailUser);
