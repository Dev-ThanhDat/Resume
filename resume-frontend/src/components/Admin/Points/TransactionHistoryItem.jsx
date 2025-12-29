'use client';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent } from '@/components/ui/card';
import { memo, useMemo } from 'react';

const transactionTypeConfig = {
  topup_bonus: { label: 'Tặng', bgColor: 'bg-orange-f265' },
  admin_give: { label: 'Cộng', bgColor: 'bg-green-308e' },
  admin_adjust: { label: 'Điều chỉnh', bgColor: 'bg-red-500' },
};

function TransactionHistoryItem({ data }) {
  const typeConfig = transactionTypeConfig[data?.type] ?? {};

  const formattedDate = useMemo(
    () => (data?.created_at ? new Date(data.created_at).toLocaleString('vi-VI') : ''),
    [data?.created_at],
  );

  const username = data?.user?.username ?? '';
  const firstLetter = username.charAt(0).toUpperCase();
  const email = data?.user?.email ?? '';
  const avatarUrl = data?.user?.avatar_url ?? '';
  const amount = data?.amount ?? 0;
  const balanceAfter = data?.balance_after ?? 0;
  const note = data?.note || '-';

  return (
    <Card className='!p-5 flex flex-col hover:shadow-lg  transition-all  items-center justify-center relative'>
      {typeConfig.label && (
        <span
          className={`absolute top-1 right-1 font-semibold text-[12px] px-2 py-[1px] rounded-tr-lg rounded-bl-lg text-white ${typeConfig.bgColor}`}
        >
          {typeConfig.label}
        </span>
      )}

      <CardContent className='flex flex-col w-full gap-3 p-0 lg:items-center lg:flex-row'>
        <div className='flex flex-col items-center mx-auto gap-2 lg:pr-3 pb-3 lg:pb-0 text-center border-b lg:border-b-0 lg:border-r max-w-[105px] w-full shrink-0'>
          <div className='p-[2px] border rounded-full w-fit bg-user relative'>
            <Avatar className='w-[62px] h-[62px] flex items-center justify-center overflow-hidden rounded-full bg-white p-[3px]'>
              <AvatarImage src={avatarUrl} className='object-cover w-full h-full rounded-full' />
              <AvatarFallback className='text-xl font-bold'>{firstLetter}</AvatarFallback>
            </Avatar>
          </div>
          <p className='capitalize text-black-2828 truncate w-full text-[13px] font-semibold'>{username}</p>
          <span className='text-gray-400 text-[10px]'>{formattedDate}</span>
        </div>

        <div className='flex-1 text-[12px] text-gray-500 flex flex-col gap-1'>
          <p>
            <span className='font-semibold capitalize text-black-2828'>Email:</span> {email}
          </p>
          <p>
            <span className='font-semibold capitalize text-black-2828'>Điểm cộng:</span> {amount}
          </p>
          <p>
            <span className='font-semibold capitalize text-black-2828'>Tổng điểm có:</span> {balanceAfter}
          </p>
          <p>
            <span className='font-semibold capitalize text-black-2828'>Ghi chú:</span> {note}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

export default memo(TransactionHistoryItem);
