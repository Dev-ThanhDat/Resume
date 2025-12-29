'use client';

import { blockUser, softDeleteUser } from '@/apis/axios';
import FiltersUser from '@/components/Admin/Users/FiltersUser';
import CustomPagination from '@/components/CustomPagination';
import { useDebounce } from '@/hooks/useDebounce';
import { toastSuccess } from '@/hooks/useToast';
import { getUserList } from '@/redux/actions/userAction';
import { useCallback, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import UserItem from './UserItem';

const UserLists = () => {
  const dispatch = useDispatch();
  const { userList } = useSelector((state) => state.user);

  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({
    email: '',
    blocked: '',
    deleted: '',
    coinSort: '',
  });
  const [loading, setLoading] = useState(false);

  const debouncedEmail = useDebounce(filters.email);

  const getFilterValue = useCallback((value) => (value && value !== 'all' ? value : undefined), []);

  const fetchUserList = useCallback(() => {
    setLoading(true);
    dispatch(
      getUserList({
        page,
        search_email: debouncedEmail || undefined,
        is_blocked: getFilterValue(filters.blocked),
        is_deleted: getFilterValue(filters.deleted),
        sort_point_balance: getFilterValue(filters.coinSort),
      }),
    ).finally(() => setLoading(false));
  }, [dispatch, page, debouncedEmail, filters, getFilterValue]);

  useEffect(() => {
    fetchUserList();
  }, [fetchUserList]);

  const patchBlockUser = useCallback(
    async (userId) => {
      const response = await blockUser(userId);
      if (response.success) {
        toastSuccess(response.message);
        fetchUserList();
      }
    },
    [fetchUserList],
  );

  const patchSoftDeletedUser = useCallback(
    async (userId) => {
      const response = await softDeleteUser(userId);
      if (response.success) {
        toastSuccess(response.message);
        fetchUserList();
      }
    },
    [fetchUserList],
  );

  const resetFilters = useCallback(() => {
    setFilters({
      email: '',
      blocked: '',
      deleted: '',
      coinSort: '',
    });
    setPage(1);
  }, []);

  return (
    <section className='flex flex-col gap-5'>
      <FiltersUser filters={filters} setFilters={setFilters} resetFilters={resetFilters} />
      <div className='flex flex-col flex-1 w-full h-full gap-5'>
        <div className='grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'>
          {userList?.users?.length > 0 ? (
            userList.users.map((item) => (
              <UserItem key={item.id} data={item} clickBlock={patchBlockUser} clickDelete={patchSoftDeletedUser} />
            ))
          ) : (
            <div className='font-semibold text-center capitalize text-black-2828 col-span-full'>
              Không tìm thấy người dùng nào
            </div>
          )}
        </div>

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
};

export default UserLists;
