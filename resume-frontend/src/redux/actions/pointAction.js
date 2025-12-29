import { getTransactionHistoryPointByAdmin } from '@/apis/axios';
import { createAsyncThunk } from '@reduxjs/toolkit';

export const getTransactionHistoryPointListByAdmin = createAsyncThunk(
  'point/getTransactionHistoryPointListByAdmin',
  async (query) => {
    const response = await getTransactionHistoryPointByAdmin(query);
    return response;
  },
);
