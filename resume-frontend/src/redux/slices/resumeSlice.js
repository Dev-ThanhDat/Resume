import { getAllResumeByUser, getDetailResumeById, updateNewTitleResume } from '@/redux/actions/resumeAction';
import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  resumeDataById: null,
  resumeDataByUser: null,
  loadingDataById: false,
};

export const resumeSlice = createSlice({
  name: 'resume',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(getDetailResumeById.pending, (state) => {
      state.loadingDataById = true;
    });
    builder.addCase(getDetailResumeById.fulfilled, (state, action) => {
      state.resumeDataById = action.payload;
      state.loadingDataById = false;
    });
    builder
      .addCase(getDetailResumeById.rejected, (state) => {
        state.loadingDataById = false;
      })

      .addCase(getAllResumeByUser.fulfilled, (state, action) => {
        const payload = {
          ...action.payload,
          resumes: action.payload?.resumes?.map((resume) => ({
            ...resume,
            workExperiences: resume.experiences,
          })),
        };
        state.resumeDataByUser = payload;
      })

      .addCase(updateNewTitleResume.fulfilled, (state, action) => {
        if (state.resumeDataById) {
          state.resumeDataById.resume = {
            ...state.resumeDataById.resume,
            ...action.payload.resume,
          };
        }
      });
  },
});

export default resumeSlice.reducer;
