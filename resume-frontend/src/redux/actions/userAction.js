import { getDetailUser, getManyUsers } from '@/apis/axios';
import { createAsyncThunk } from '@reduxjs/toolkit';

export const getUserList = createAsyncThunk('user/getUserList', async (query) => {
  const response = await getManyUsers(query);
  return response;
});

export const getDetailAUser = createAsyncThunk('user/getDetailAUser', async () => {
  const response = await getDetailUser();
  return response;
});
