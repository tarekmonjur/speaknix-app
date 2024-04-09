import { createAsyncThunk, createSelector, createSlice } from '@reduxjs/toolkit';
import { IAuthSliceState, ISignupInput } from '../../types';
import apiClient from '../api/api';
import { IUnSafeObject } from './../../types/types';
import { AppState } from './../index';

const AuthSliceName = 'authSlice';

export const authLogin = createAsyncThunk(
  'auth/login',
  async (payload: IUnSafeObject, thunkAPI) => {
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
  },
);

export const authLogout = createAsyncThunk('auth/logout', async (_paylaod, thunkAPI) => {
  try {
    const state = thunkAPI.getState() as { authSlice: IAuthSliceState };
    const session_id = state?.authSlice?.user?.session_id;
    const accessToken = state?.authSlice?.user?.access_token ?? '';
    const response = await apiClient.request({
      method: 'post',
      url: '/auth/logout',
      params: { session_id },
      headers: {
        Authorization: `bearer ${accessToken}`,
      },
    });
    return response.data;
  } catch (error) {
    console.log('failed auth login', error);
    return thunkAPI.rejectWithValue(error);
  }
});

export const authRefreshToken = createAsyncThunk('token/refresh', async (_payload, thunkAPI) => {
  try {
    console.log(thunkAPI.getState());
    const { authSlice } = thunkAPI.getState() as { authSlice: IAuthSliceState };
    const token = authSlice?.user?.refresh_token;
    if (!token) {
      throw new Error('token not found');
    }
    const response = await apiClient.request({
      method: 'post',
      url: '/token/refresh',
      params: { token },
    });
    return response.data;
  } catch (error) {
    console.log('failed token refresh', error);
    return thunkAPI.rejectWithValue(error);
  }
});

export const authSignup = createAsyncThunk(
  'auth/register',
  async (payload: ISignupInput, thunkAPI) => {
    try {
      const response = await apiClient.request({
        method: 'post',
        url: '/auth/register',
        data: payload,
      });
      return response.data;
    } catch (error) {
      console.log('failed auth signup', error);
      return thunkAPI.rejectWithValue(error);
    }
  },
);

export const authProviderSignup = createAsyncThunk(
  'auth/register/provider',
  async (token: string, thunkAPI) => {
    try {
      const response = await apiClient.request({
        method: 'post',
        url: '/auth/register/provider',
        headers: {
          Authorization: 'Bearer ' + token,
        },
      });
      return response.data;
    } catch (error) {
      console.log('failed auth signup', error);
      return thunkAPI.rejectWithValue(error);
    }
  },
);

const initialState: IAuthSliceState = {
  user: null,
  isLoading: false,
  errors: null,
};

export const AuthSlice = createSlice({
  name: AuthSliceName,
  initialState,
  reducers: {
    logout(state, action) {
      console.log(action);
      state.user = null;
    },
  },
  extraReducers: builder => {
    // builder.addCase(REHYDRATE, state => {
    //   if (state.user) {
    //     state.user = state.user ?? null;
    //   }
    // });

    // login action
    builder.addCase(authLogin.pending, state => {
      state.isLoading = true;
    });
    builder.addCase(authLogin.fulfilled, (state, action) => {
      state.isLoading = false;
      state.user = {
        ...(action.payload?.data?.user ?? {}),
        ...(action.payload?.data?.token ?? {}),
      };
    });
    builder.addCase(authLogin.rejected, (state, action) => {
      state.isLoading = false;
      state.errors = action.payload as IUnSafeObject;
    });

    // login-out action
    builder.addCase(authLogout.pending, state => {
      state.isLoading = true;
    });
    builder.addCase(authLogout.fulfilled, state => {
      state.isLoading = false;
      state.user = null;
    });
    builder.addCase(authLogout.rejected, (state, action) => {
      state.isLoading = false;
      state.errors = action.payload as IUnSafeObject;
      if (state.errors.status === 401) {
        state.user = null;
      }
    });

    // refresh token action
    builder.addCase(authRefreshToken.pending, state => {
      state.isLoading = true;
    });
    builder.addCase(authRefreshToken.fulfilled, (state, action) => {
      state.isLoading = false;
      state.user = {
        ...(state.user ?? {}),
        ...(action.payload?.data ?? {}),
      };
    });
    builder.addCase(authRefreshToken.rejected, (state, action) => {
      state.isLoading = false;
      state.errors = action.payload as IUnSafeObject;
    });

    // signup action
    builder.addCase(authSignup.pending, state => {
      state.isLoading = true;
    });
    builder.addCase(authSignup.fulfilled, (state, action) => {
      state.isLoading = false;
      console.log(action);
      if (action.payload?.status === 200 && action.payload?.data) {
        state.user = {
          ...(action.payload?.data?.user ?? {}),
          ...(action.payload?.data?.token ?? {}),
        };
      }
    });
    builder.addCase(authSignup.rejected, (state, action) => {
      state.isLoading = false;
      state.errors = action.payload as IUnSafeObject;
    });

    // provider signup action
    builder.addCase(authProviderSignup.pending, state => {
      state.isLoading = true;
    });
    builder.addCase(authProviderSignup.fulfilled, (state, action) => {
      state.isLoading = false;
      console.log(action);
      // if (action.payload?.status === 200 && action.payload?.data) {
      //   state.user = {
      //     ...(action.payload?.data?.user ?? {}),
      //     ...(action.payload?.data?.token ?? {}),
      //   };
      // }
    });
    builder.addCase(authProviderSignup.rejected, (state, action) => {
      state.isLoading = false;
      state.errors = action.payload as IUnSafeObject;
    });
  },
});

const authState = (state: AppState) => state.authSlice;
export const authSelector = createSelector(authState, auth => auth);
export const userSelector = createSelector(authState, auth => auth.user);
export const logedinSelector = createSelector(userSelector, user => !!user?.access_token);
export const accessTokeExpiredSelector = createSelector(userSelector, user => {
  let isExpired = true;
  if (user?.access_token_expires_in) {
    let expireIn = user?.access_token_expires_in as string;
    expireIn += 'Z';
    isExpired = new Date(expireIn) < new Date();
  }
  return isExpired;
});

export const { logout } = AuthSlice.actions;
export default AuthSlice.reducer;
