import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { createAsyncThunk, createSelector, createSlice } from '@reduxjs/toolkit';
import { REHYDRATE } from 'redux-persist';
import {
  EAuthAction,
  EAuthProvider,
  IAuthProvider,
  IAuthSliceState,
  ISignupInput,
} from '../../types';
import { IApiResponse, IUnSafeObject } from '../../types/types';
import apiClient from '../api/api';
import { AppState } from '../index';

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

export const authLogout = createAsyncThunk('auth/logout', async (_payload, thunkAPI) => {
  try {
    const state = thunkAPI.getState() as { authSlice: IAuthSliceState };
    const session_id = state?.authSlice?.user?.session_id;
    const accessToken = state?.authSlice?.user?.access_token ?? '';
    const provider = state?.authSlice?.user?.provider as EAuthProvider;
    const response = await apiClient.request({
      method: 'post',
      url: '/auth/logout',
      params: { session_id },
      headers: {
        Authorization: `bearer ${accessToken}`,
      },
    });

    if (provider === EAuthProvider.GOOGLE) {
      try {
        await GoogleSignin.revokeAccess();
        await GoogleSignin.signOut();
      } catch (error) {
        console.log('Google signOut Failed');
      }
    }

    return response.data;
  } catch (error) {
    console.log('failed auth logout', error);
    return thunkAPI.rejectWithValue(error);
  }
});

export const authRefreshToken = createAsyncThunk('token/refresh', async (_payload, thunkAPI) => {
  try {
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

const authProviderLogin = async (token: string) => {
  try {
    const response = await apiClient.request({
      method: 'post',
      url: '/auth/login/provider',
      headers: {
        Authorization: 'Bearer ' + token,
      },
    });
    return response.data;
  } catch (errors) {
    console.log('failed auth provider login', errors);
    const { status, error } = errors as IApiResponse;
    if (status === 400 && error === 'User does not exist') {
      return await authProviderSignup(token);
    }
    throw errors;
  }
};

const authProviderSignup = async (token: string) => {
  try {
    const response = await apiClient.request({
      method: 'post',
      url: '/auth/register/provider',
      headers: {
        Authorization: 'Bearer ' + token,
      },
    });
    return response.data;
  } catch (errors) {
    console.log('failed auth provider signup', errors);
    const { status, error } = errors as IApiResponse;
    if (status === 400 && error === 'An account with this email already exists') {
      return await authProviderLogin(token);
    } else {
      throw errors;
    }
  }
};

export const authProvider = createAsyncThunk(
  'auth/provider',
  async (payload: IAuthProvider, thunkAPI) => {
    try {
      await new Promise(resolve => setTimeout(() => resolve(1), 1000));
      if (payload?.authAction === EAuthAction.LOGIN) {
        return await authProviderLogin(payload.firebaseToken);
      }

      if (payload?.authAction === EAuthAction.SIGNUP) {
        return await authProviderSignup(payload.firebaseToken);
      }
    } catch (error) {
      console.log('failed auth provider', error);
      return thunkAPI.rejectWithValue(error);
    }
  },
);

export const getUserDetails = createAsyncThunk('user/getUser', async (_payload, thunkAPI) => {
  try {
    const state = thunkAPI.getState() as { authSlice: IAuthSliceState };
    const accessToken = state?.authSlice?.user?.access_token ?? '';
    const response = await apiClient.request({
      method: 'get',
      url: '/user/get-user',
      headers: {
        Authorization: `bearer ${accessToken}`,
      },
    });

    return response.data;
  } catch (error) {
    console.log('failed get user details', error);
    return thunkAPI.rejectWithValue(error);
  }
});

const initialState: IAuthSliceState = {
  user: null,
  userDetails: null,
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
    reloadAuth(state, action) {
      state.isLoading = action.payload ?? true;
    },
  },
  extraReducers: builder => {
    builder.addCase(REHYDRATE, (state, _action) => {
      // console.log('AuthSlice REHYDRATE', { state, _action });
      if (state.errors?.status === 401 && state.user) {
        state.user = { ...state.user, access_token: null };
      }
    });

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
      state.userDetails = null;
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
      state.user = null;
    });

    // signup action
    builder.addCase(authSignup.pending, state => {
      state.isLoading = true;
    });
    builder.addCase(authSignup.fulfilled, (state, action) => {
      state.isLoading = false;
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

    // auth provider action
    builder.addCase(authProvider.pending, state => {
      state.isLoading = true;
    });
    builder.addCase(authProvider.fulfilled, (state, action) => {
      state.isLoading = false;
      if (action?.payload?.status === 200 && action?.payload?.data) {
        state.user = {
          ...(action.payload?.data?.user ?? {}),
          ...(action.payload?.data?.token ?? {}),
        };
      }
    });
    builder.addCase(authProvider.rejected, (state, action) => {
      state.isLoading = false;
      state.errors = action.payload as IUnSafeObject;
    });

    // get user details action
    builder.addCase(getUserDetails.pending, state => {
      state.isLoading = true;
    });
    builder.addCase(getUserDetails.fulfilled, (state, action) => {
      state.isLoading = false;
      if (action?.payload?.status === 200 && action?.payload?.data) {
        state.userDetails = action.payload?.data?.user ?? {};
      }
    });
    builder.addCase(getUserDetails.rejected, (state, action) => {
      state.isLoading = false;
      state.errors = action.payload as IUnSafeObject;
    });
  },
});

const authState = (state: AppState) => state.authSlice;
export const authLoadingSelector = createSelector(
  (state: AppState) => state.authSlice,
  auth => auth.isLoading,
);
export const userSelector = createSelector(authState, auth => auth.user);
export const userDetailsSelector = createSelector(authState, auth => auth.userDetails);
export const accessTokenSelector = createSelector(userSelector, user => !!user?.access_token);
export const accessTokeExpiredSelector = createSelector(userSelector, user => {
  let isExpired = true;
  if (user?.access_token_expires_in) {
    let expireIn = user?.access_token_expires_in as string;
    expireIn += 'Z';
    isExpired = new Date(expireIn) < new Date();
  }
  return isExpired;
});
export const currentSubscriptionSelector = createSelector(userDetailsSelector, details => {
  const { subscriptions } = details as IUnSafeObject<Record<string, any>>;
  const currentSubs = (subscriptions ?? []).find(
    (sub: IUnSafeObject<any>) => sub?.status === 'active',
  );
  return currentSubs ?? subscriptions?.[0];
});

export const { logout, reloadAuth } = AuthSlice.actions;
export default AuthSlice.reducer;
