'use client';

import { permanentlyDeleteUser } from '@/apis/axios';
import UserItemDeleted from '@/components/Admin/Users/DeletedUser/UserItemDeleted';
import CustomPagination from '@/components/CustomPagination';
import { Input } from '@/components/ui/input';
import { useDebounce } from '@/hooks/useDebounce';
import { toastSuccess } from '@/hooks/useToast';
import { getUserList } from '@/redux/actions/userAction';
import { useCallback, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

function DeletedUser() {
  const dispatch = useDispatch();
  const { userList } = useSelector((state) => state.user);

  const [page, setPage] = useState(1);
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const debouncedEmail = useDebounce(email);

  const fetchDeletedUsers = useCallback(async () => {
    setLoading(true);
    try {
      dispatch(
        getUserList({
          page,
          search_email: debouncedEmail || undefined,
          is_deleted: true,
        }),
      );
    } finally {
      setLoading(false);
    }
  }, [dispatch, page, debouncedEmail]);

  useEffect(() => {
    fetchDeletedUsers();
  }, [fetchDeletedUsers]);

  const handleDelete = useCallback(
    async (userId) => {
      const response = await permanentlyDeleteUser(userId);
      if (response.success) {
        toastSuccess(response.message);
        fetchDeletedUsers();
      }
    },
    [fetchDeletedUsers],
  );

  const handleEmailChange = useCallback((e) => {
    setEmail(e.target.value);
    setPage(1);
  }, []);

  return (
    <section className='flex flex-col gap-6'>
      <div>
        <Input
          type='text'
          placeholder='Tìm theo email...'
          value={email}
          onChange={handleEmailChange}
          className='p-5 bg-white rounded-xl'
        />
      </div>

      <div className='flex flex-col flex-1 w-full h-full gap-5'>
        <section className='grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'>
          {userList?.users?.map((item) => (
            <UserItemDeleted key={item.id} data={item} clickDelete={handleDelete} />
          ))}
        </section>

        {!loading && (
          <CustomPagination
            totalPages={userList?.pagination?.totalPages ?? 1}
            currentPage={userList?.pagination?.currentPage ?? 1}
            onPageChange={setPage}
          />
        )}
      </div>
    </section>
  );
}

export default DeletedUser;
