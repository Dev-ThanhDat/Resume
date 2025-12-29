import { getTransactionHistoryPointListByAdmin } from '@/redux/actions/pointAction';
import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  pointListByAdmin: null,
};

export const levelSlice = createSlice({
  name: 'level',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(getTransactionHistoryPointListByAdmin.fulfilled, (state, action) => {
      state.isLoading = false;
      state.pointListByAdmin = action.payload;
    });
  },
});

export default levelSlice.reducer;
