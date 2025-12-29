'use client';

import FilterPoint from '@/components/Admin/Points/FilterPoint';
import TransactionHistoryItem from '@/components/Admin/Points/TransactionHistoryItem';
import CustomPagination from '@/components/CustomPagination';
import { useDebounce } from '@/hooks/useDebounce';
import { getTransactionHistoryPointListByAdmin } from '@/redux/actions/pointAction';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';

const PointsList = () => {
  const dispatch = useDispatch();
  const { pointListByAdmin } = useSelector((state) => state.point);

  const [filters, setFilters] = useState({
    email: '',
    type: '',
    exactDate: '',
    amountFrom: '',
    amountTo: '',
  });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);

  const debouncedEmail = useDebounce(filters.email);

  const queryParams = useMemo(
    () => ({
      page,
      search_email: debouncedEmail,
      type: filters.type,
      exact_date: filters.exactDate,
      amount_from: filters.amountFrom,
      amount_to: filters.amountTo,
    }),
    [page, debouncedEmail, filters],
  );

  const fetchTransactionHistoryListByAdmin = useCallback(() => {
    setLoading(true);
    dispatch(getTransactionHistoryPointListByAdmin(queryParams)).finally(() => setLoading(false));
  }, [dispatch, queryParams]);

  useEffect(() => {
    fetchTransactionHistoryListByAdmin();
  }, [fetchTransactionHistoryListByAdmin]);

  return (
    <section className='flex flex-col gap-5'>
      <FilterPoint filters={filters} setFilters={setFilters} />

      <div className='grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3'>
        {pointListByAdmin?.pointTransactions?.length > 0 ? (
          pointListByAdmin.pointTransactions.map((item) => <TransactionHistoryItem key={item.id} data={item} />)
        ) : (
          <div className='font-semibold text-center capitalize text-black-2828 col-span-full'>
            Không tìm lịch sử nào
          </div>
        )}
      </div>

      {!loading && (
        <CustomPagination
          totalPages={pointListByAdmin?.pagination?.totalPages ?? 1}
          currentPage={pointListByAdmin?.pagination?.currentPage ?? 1}
          onPageChange={setPage}
        />
      )}
    </section>
  );
};

export default PointsList;
