'use client';

import CountUser from '@/components/Admin/Users/CountUser';
import DetailUser from '@/components/Admin/Users/DetailUser';
import RoleUser from '@/components/Admin/Users/RoleUser';
import TooltipActionUser from '@/components/Admin/Users/TooltipActionUser';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@radix-ui/react-avatar';
import { Eye, Lock, LockKeyhole, LockKeyholeOpen, Trash, Trash2 } from 'lucide-react';
import { memo } from 'react';

const UserItem = ({ data, clickBlock, clickDelete }) => {
  return (
    <>
      <Card className='bg-[url("/images/bg-user.jpg")]  hover:shadow-lg  transition-all duration-300  bg-no-repeat relative'>
        {data?.is_deleted && (
          <span className='absolute top-2 left-2 capitalize font-semibold bg-deleted text-[10px] text-white px-2 py-[2px] rounded-tr-lg rounded-bl-lg'>
            Đã xóa
          </span>
        )}

        {data?.is_blocked && (
          <span className='absolute capitalize font-semibold top-2 right-2 bg-blocked text-[10px] px-1 py-[2px] rounded-tr-lg rounded-bl-lg'>
            Đã chặn
          </span>
        )}

        <CardHeader className='flex flex-col items-center'>
          <div className='p-[2px] border rounded-full bg-user relative'>
            <Avatar className=' w-[82px] flex overflow-hidden items-center justify-center h-[82px] bg-white rounded-full p-[5px]'>
              <AvatarImage
                src={`${process.env.NEXT_PUBLIC_API_ENDPOINT}/uploads/${data?.avatar_url}`}
                className='object-cover w-full h-full rounded-full'
              />
              <AvatarFallback className='text-xl font-bold'>{data?.username?.charAt(0).toUpperCase()}</AvatarFallback>
            </Avatar>

            <span
              className={`absolute bottom-0 flex items-center justify-center p-1 text-white border border-white rounded-full right-2 size-5 ${data?.is_blocked ? 'bg-red-500' : 'bg-green-308e'}`}
            >
              {data?.is_blocked === false ? <LockKeyholeOpen size={15} /> : <Lock size={15} />}
            </span>
          </div>
        </CardHeader>

        <CardContent>
          <h2 className='font-bold text-center capitalize'>{data?.username}</h2>
          <p className='text-center text-[12px] text-gray-400 truncate'>{data?.email}</p>
          <RoleUser role={data?.role} />
        </CardContent>

        <CardFooter className='flex flex-col gap-3'>
          <div className='flex flex-wrap justify-around w-full pb-2 border-b'>
            <CountUser count={data?._count.favorite_templates} label='Yêu thích' />
            <div className='w-[1px] h-[20px] bg-gray-400'></div>
            <CountUser count={data?._count.feedbacks} label='Thanh toán' />
            <div className='w-[1px] h-[20px] bg-gray-400'></div>
            <CountUser count={data?.point_balance} label='Điểm' point />
          </div>

          <div className='flex items-center justify-around w-full'>
            <TooltipActionUser
              showDrawer
              activeIcon={Eye}
              activeLabel='Chi tiết'
              drawerContent={<DetailUser data={data} />}
            />

            <TooltipActionUser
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
                data?.is_blocked ? 'Bạn có chắc muốn bỏ chặn người dùng này?' : 'Bạn có chắc muốn chặn người dùng này?'
              }
            />

            <TooltipActionUser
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
                data?.is_deleted ? 'Bạn có chắc muốn khôi phục người dùng này?' : 'Bạn có chắc muốn xóa người dùng này?'
              }
            />
          </div>
        </CardFooter>
      </Card>
    </>
  );
};

export default memo(UserItem);
