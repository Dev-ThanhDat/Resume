import { getCategoryListByAdmin } from '@/redux/actions/categoryAction';
import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  categoryListByAdmin: null,
};

export const categorySlice = createSlice({
  name: 'category',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(getCategoryListByAdmin.fulfilled, (state, action) => {
      state.categoryListByAdmin = action.payload;
    });
  },
});

export default categorySlice.reducer;
