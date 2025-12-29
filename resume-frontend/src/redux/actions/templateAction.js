import { getAllTemplateByAdmin, getAllTemplateByUser, getTemplateBySlug } from '@/apis/axios';
import { createAsyncThunk } from '@reduxjs/toolkit';

export const getTemplateListByAdmin = createAsyncThunk('template/getTemplateListByAdmin', async (query) => {
  const response = await getAllTemplateByAdmin(query);
  return response;
});

export const getTemplateListByUser = createAsyncThunk('template/getTemplateListByUser', async (query) => {
  const response = await getAllTemplateByUser(query);
  return response;
});

export const getDetailTemplateBySlug = createAsyncThunk(
  'template/getDetailTemplateBySlug',
  async ({ slug, userId }) => {
    const response = await getTemplateBySlug(slug, userId);
    return response;
  },
);
