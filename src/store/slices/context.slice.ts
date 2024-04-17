import { createAsyncThunk, createSelector, createSlice } from '@reduxjs/toolkit';
import { IAuthSliceState, IContextSliceState } from '../../types';
import apiClient, { API_BASE_PREFIX } from '../api/api';
import { IUnSafeObject } from './../../types/types';
import { AppState } from './../index';

const ContextSliceName = 'contextSlice';

export const fetchVoices = createAsyncThunk('context/voices', async (isUser: boolean, thunkAPI) => {
  try {
    const state = thunkAPI.getState() as { authSlice: IAuthSliceState };
    const accessToken = state?.authSlice?.user?.access_token ?? '';
    const response = await apiClient.request({
      method: 'get',
      url: `${API_BASE_PREFIX}/voices`,
      params: { per_page: 1000, page: 1, is_user: isUser ?? false },
      headers: {
        Authorization: `bearer ${accessToken}`,
      },
    });
    return response.data;
  } catch (error) {
    console.log('failed fetch voices', error);
    return thunkAPI.rejectWithValue(error);
  }
});

export const fetchMOdels = createAsyncThunk('context/models', async (_payload, thunkAPI) => {
  try {
    const response = await apiClient.request({
      method: 'get',
      url: `${API_BASE_PREFIX}/models`,
    });
    return response.data;
  } catch (error) {
    console.log('failed fetch models', error);
    return thunkAPI.rejectWithValue(error);
  }
});

const initialState: IContextSliceState = {
  voices: [],
  models: [],
  isLoading: false,
  errors: null,
};

export const ContextSlice = createSlice({
  name: ContextSliceName,
  initialState,
  reducers: {
    // logout(state, action) {},
  },
  extraReducers: builder => {
    // fetch voices action
    builder.addCase(fetchVoices.pending, state => {
      state.isLoading = true;
    });
    builder.addCase(fetchVoices.fulfilled, (state, action) => {
      state.isLoading = false;
      state.voices = action.payload?.data;
    });
    builder.addCase(fetchVoices.rejected, (state, action) => {
      state.isLoading = false;
      state.errors = action.payload as IUnSafeObject;
    });

    // fetch models action
    builder.addCase(fetchMOdels.pending, state => {
      state.isLoading = true;
    });
    builder.addCase(fetchMOdels.fulfilled, (state, action) => {
      state.isLoading = false;
      state.models = action.payload?.data;
    });
    builder.addCase(fetchMOdels.rejected, (state, action) => {
      state.isLoading = false;
      state.errors = action.payload as IUnSafeObject;
    });
  },
});

const contextState = (state: AppState) => state.contextSlice;
export const contextSelector = createSelector(contextState, context => context);
export const voicesSelector = createSelector(contextState, context => context.voices);
export const modelsSelector = createSelector(contextState, context => context.models);

export const contextReducer = ContextSlice.reducer;
