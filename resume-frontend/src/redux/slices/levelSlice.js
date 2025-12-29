import { getLevelListByAdmin } from '@/redux/actions/levelAction';
import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  levelListByAdmin: null,
};

export const levelSlice = createSlice({
  name: 'level',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(getLevelListByAdmin.fulfilled, (state, action) => {
      state.levelListByAdmin = action.payload;
    });
  },
});

export default levelSlice.reducer;
