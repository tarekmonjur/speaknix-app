import {
  createAsyncThunk,
  // createSelector,
  createSlice,
} from '@reduxjs/toolkit';
import apiClient from '../api/api';
import { AppState } from './../index';

const authSlice = 'authSlice';

export const authLogin = createAsyncThunk('auth/login', async (payload, thunkAPI) => {
  try {
    const response = await apiClient.request({
      method: 'post',
      url: '/auth/login',
      data: payload,
    });
    return response.data;
  } catch (error) {
    console.log('failed auth login', error);
    return thunkAPI.rejectWithValue(error);
  }
});

const initialState = {
  user: null,
  accessToken: null,
  isLoading: false,
  errors: null,
};

export const AuthSlice = createSlice({
  name: authSlice,
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder.addCase(authLogin.pending, state => {
      // state.isLoading = true;
    });
    builder.addCase(authLogin.fulfilled, (state, action) => {
      // state.isLoading = false;
      state.user = action.payload;
    });
    builder.addCase(authLogin.rejected, (state, action) => {
      // state.isLoading = false;
      // state.errors = action.payload;
    });
  },
});

export const selectUser = (state: AppState) => state.authSlice.user;

// export const userSelector = createSelector(selectUser, user => user);

export const {} = AuthSlice.actions;
export default AuthSlice.reducer;
