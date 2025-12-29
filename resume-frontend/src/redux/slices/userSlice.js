import { getDetailAUser, getUserList } from '@/redux/actions/userAction';
import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  userList: null,
  detailUser: null,
  loadingDetailUser: false,
};

export const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(getUserList.fulfilled, (state, action) => {
      state.userList = action.payload;
    });

    builder.addCase(getDetailAUser.pending, (state, action) => {
      state.loadingDetailUser = true;
    });
    builder.addCase(getDetailAUser.fulfilled, (state, action) => {
      state.detailUser = action.payload;
      state.loadingDetailUser = false;
    });
    builder.addCase(getDetailAUser.rejected, (state, action) => {
      state.loadingDetailUser = false;
    });
  },
});

export default userSlice.reducer;
