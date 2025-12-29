import { getAllCategoryByAdmin } from '@/apis/axios';
import { createAsyncThunk } from '@reduxjs/toolkit';

export const getCategoryListByAdmin = createAsyncThunk('category/getCategoryListByAdmin', async (query) => {
  const response = await getAllCategoryByAdmin(query);
  return response;
});
