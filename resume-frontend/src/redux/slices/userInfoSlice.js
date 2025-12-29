import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  userData: null,
};

const userInfoSlice = createSlice({
  name: 'user-info',
  initialState,
  reducers: {
    setUser: (state, action) => {
      state.userData = action.payload;
    },
    clearUser: (state) => {
      state.userData = null;
      localStorage.removeItem('msrAccessToken');
    },
  },
});

export const { setUser, clearUser } = userInfoSlice.actions;
export default userInfoSlice.reducer;
