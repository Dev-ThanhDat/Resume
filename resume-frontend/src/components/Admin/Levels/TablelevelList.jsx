'use client';

import EditLevelDialog from '@/components/Admin/Levels/EditLevelDialog';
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
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Trash2 } from 'lucide-react';
import { memo, useCallback, useMemo } from 'react';

const TableRowLevel = memo(({ row, clickDelete }) => {
  const handleDelete = useCallback(() => {
    clickDelete(row.id);
  }, [row.id, clickDelete]);

  return (
    <TableRow>
      <TableCell className='text-center whitespace-nowrap text-black-2828'>{row.id}</TableCell>
      <TableCell className='capitalize whitespace-nowrap'>{row.name}</TableCell>
      <TableCell className='whitespace-nowrap'>{row.slug}</TableCell>
      <TableCell className='text-center whitespace-nowrap'>{row.position}</TableCell>
      <TableCell className='text-center '>
        {row.is_blocked ? (
          <span className='px-2 py-[1px] whitespace-nowrap rounded-tr-lg rounded-bl-lg text-[12px] font-semibold bg-green-308e/20 text-green-308e w-fit'>
            Có
          </span>
        ) : (
          <span className='px-2 py-[1px] whitespace-nowrap rounded-tr-lg rounded-bl-lg text-[12px] font-semibold bg-orange-f265/20 text-orange-f265 w-fit'>
            Không
          </span>
        )}
      </TableCell>
      <TableCell className='text-center whitespace-nowrap'>{row.total_templates}</TableCell>
      <TableCell className='flex items-center justify-center gap-3 whitespace-nowrap'>
        <EditLevelDialog category={row} />
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant='secondary' size='iconEdit' className='text-red-500 hover:bg-red-500 hover:text-white'>
              <Trash2 />
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Xác nhận xóa</AlertDialogTitle>
              <AlertDialogDescription>
                Bạn có chắc chắn muốn xóa cấp độ &apos;{row.name}&apos; không?
                <br />
                Hành động này không thể hoàn tác.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Hủy</AlertDialogCancel>
              <AlertDialogAction onClick={handleDelete} className='text-white bg-red-500 hover:bg-red-600'>
                Xóa
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </TableCell>
    </TableRow>
  );
});
TableRowLevel.displayName = 'TableRowLevel';

const TableLevelList = memo(({ levels, clickDelete }) => {
  const data = useMemo(() => levels || [], [levels]);

  return (
    <div className='bg-white p-[15px] rounded-lg'>
      <Table>
        <TableHeader>
          <TableRow className='hover:bg-green-308e bg-green-308e'>
            <TableHead className='text-center'>ID</TableHead>
            <TableHead>Tên cấp độ</TableHead>
            <TableHead>Slug</TableHead>
            <TableHead className='text-center'>Vị trí</TableHead>
            <TableHead className='text-center'>Chặn</TableHead>
            <TableHead className='text-center'>Mẫu đã tạo</TableHead>
            <TableHead className='text-center'>Hành động</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.length > 0 ? (
            data.map((row) => <TableRowLevel key={row.id} row={row} clickDelete={clickDelete} />)
          ) : (
            <TableRow>
              <TableCell colSpan={7} className='h-24 text-center'>
                Không có dữ liệu
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
});
TableLevelList.displayName = 'TableLevelList';

export default TableLevelList;
