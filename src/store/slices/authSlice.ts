import {
  createAsyncThunk,
  // createSelector,
  createSlice,
} from '@reduxjs/toolkit';
import { REHYDRATE } from 'redux-persist';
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

export const authSignup = createAsyncThunk('auth/signup', async (payload, thunkAPI) => {
  try {
    payload.username = payload.name;
    const response = await apiClient.request({
      method: 'post',
      url: '/auth/login',
      data: payload,
    });
    return response.data;
  } catch (error) {
    console.log('failed auth signup', error);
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
  reducers: {
    logout(state, action) {
      console.log(action);
      state.user = null;
      state.accessToken = null;
    },
  },
  extraReducers: builder => {
    builder.addCase(REHYDRATE, state => {
      if (state.user) {
        state.accessToken = state.user?.token;
      }
    });
    builder.addCase(authLogin.pending, state => {
      // state.isLoading = true;
    });
    builder.addCase(authLogin.fulfilled, (state, action) => {
      // state.isLoading = false;
      state.user = action.payload;
      state.accessToken = action.payload?.token;
    });
    builder.addCase(authLogin.rejected, (state, action) => {
      // state.isLoading = false;
      // state.errors = action.payload;
    });

    builder.addCase(authSignup.fulfilled, (state, action) => {
      // state.isLoading = false;
      state.user = action.payload;
      state.accessToken = action.payload?.token;
    });
  },
});

export const selectUser = (state: AppState) => state.authSlice.user;

// export const userSelector = createSelector(selectUser, user => user);

export const { logout } = AuthSlice.actions;
export default AuthSlice.reducer;
