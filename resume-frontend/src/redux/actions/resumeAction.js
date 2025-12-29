import { getResumeById, getResumeByUser, updateTitleResume } from '@/apis/axios';
import { createAsyncThunk } from '@reduxjs/toolkit';

export const getDetailResumeById = createAsyncThunk('resume/getDetailResumeById', async (resumeId) => {
  const response = await getResumeById(resumeId);
  return response;
});

export const getAllResumeByUser = createAsyncThunk('resume/getAllResumeByUser', async (query) => {
  const response = await getResumeByUser(query);
  return response;
});

export const updateNewTitleResume = createAsyncThunk('resume/updateNewTitleResume', async ({ resumeId, title }) => {
  const response = await updateTitleResume(resumeId, title);
  return response;
});
