import { createSelector, createSlice } from '@reduxjs/toolkit';
import { AppState } from './../index';

const authSlice = 'authSlice';

const initialState = {
  user: null,
  accessToken: null,
  isLoading: false,
};

export const AuthSlice = createSlice({
  name: authSlice,
  initialState,
  reducers: {},
  // extraReducers: {},
});

export const selectUser = (state: AppState) => state.authSlice.user;

export const userSelector = createSelector(selectUser, user => user);

export const {} = AuthSlice.actions;
export default AuthSlice.reducer;
