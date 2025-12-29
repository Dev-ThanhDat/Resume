import { getDetailTemplateBySlug, getTemplateListByAdmin, getTemplateListByUser } from '@/redux/actions/templateAction';
import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  templateListByAdmin: null,
  templateListByUser: null,
  detailTemplateBySlug: null,
  loadingDetailTemplateBySlug: false,
};

export const templateSlice = createSlice({
  name: 'template',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(getTemplateListByAdmin.fulfilled, (state, action) => {
      state.templateListByAdmin = action.payload;
    });

    builder.addCase(getTemplateListByUser.fulfilled, (state, action) => {
      state.templateListByUser = action.payload;
    });

    builder.addCase(getDetailTemplateBySlug.pending, (state, action) => {
      state.loadingDetailTemplateBySlug = true;
    });
    builder.addCase(getDetailTemplateBySlug.fulfilled, (state, action) => {
      state.detailTemplateBySlug = action.payload;
      state.loadingDetailTemplateBySlug = false;
    });
    builder.addCase(getDetailTemplateBySlug.rejected, (state, action) => {
      state.loadingDetailTemplateBySlug = false;
    });
  },
});

export default templateSlice.reducer;
