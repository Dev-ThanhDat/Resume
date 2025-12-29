import { getAllLevelByAdmin } from '@/apis/axios';
import { createAsyncThunk } from '@reduxjs/toolkit';

export const getLevelListByAdmin = createAsyncThunk('level/getLevelListByAdmin', async (query) => {
  const response = await getAllLevelByAdmin(query);
  return response;
});
