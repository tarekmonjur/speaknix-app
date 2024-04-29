import { createAsyncThunk, createSelector, createSlice } from '@reduxjs/toolkit';
import { REHYDRATE } from 'redux-persist';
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

    // const voices = response.data?.voices ?? [];
    // if (!voices.length) {
    //   const results = await apiClient.get('https://api.elevenlabs.io/v1/voices');
    //   response.data = {
    //     data: results.data,
    //   };
    // }
    return response.data;
  } catch (error) {
    console.log('failed fetch voices', error);
    return thunkAPI.rejectWithValue(error);
  }
});

export const fetchModels = createAsyncThunk('context/models', async (_payload, thunkAPI) => {
  try {
    const state = thunkAPI.getState() as { authSlice: IAuthSliceState };
    const accessToken = state?.authSlice?.user?.access_token ?? '';
    const response = await apiClient.request({
      method: 'get',
      url: `${API_BASE_PREFIX}/models`,
      headers: {
        Authorization: `bearer ${accessToken}`,
      },
    });
    return response.data;
  } catch (error) {
    console.log('failed fetch models', error);
    return thunkAPI.rejectWithValue(error);
  }
});

export const fetchDefaultVoices = createAsyncThunk(
  'context/defaultVoice',
  async (_payload, thunkAPI) => {
    try {
      const response = await apiClient.get('https://api.elevenlabs.io/v1/voices');
      return response.data;
    } catch (error) {
      console.log('failed fetch models', error);
      return thunkAPI.rejectWithValue(error);
    }
  },
);

const initialState: IContextSliceState = {
  voices: null,
  models: null,
  defaultVoices: null,
  isLoading: false,
  errors: null,
};

export const ContextSlice = createSlice({
  name: ContextSliceName,
  initialState,
  reducers: {
    resetContextState(state, action) {
      console.log('reset.....', action);
      state.voices = null;
      state.models = null;
    },
  },
  extraReducers: builder => {
    builder.addCase(REHYDRATE, (state, action) => {
      // console.log('ContextSlice REHYDRATE', JSON.stringify({ state, action }));
      if (state.voices === null || state.models === null) {
        state.voices = null;
        state.models = null;
      }
    });

    // fetch voices action
    builder.addCase(fetchVoices.pending, state => {
      state.isLoading = true;
      state.errors = null;
    });
    builder.addCase(fetchVoices.fulfilled, (state, action) => {
      state.isLoading = false;
      state.voices = action.payload?.data?.voices ?? [];
    });
    builder.addCase(fetchVoices.rejected, (state, action) => {
      state.isLoading = false;
      state.errors = action.payload as IUnSafeObject;
    });

    // fetch models action
    builder.addCase(fetchModels.pending, state => {
      state.isLoading = true;
      state.errors = null;
    });
    builder.addCase(fetchModels.fulfilled, (state, action) => {
      state.isLoading = false;
      state.models = action.payload?.data?.models ?? [];
    });
    builder.addCase(fetchModels.rejected, (state, action) => {
      state.isLoading = false;
      state.errors = action.payload as IUnSafeObject;
    });

    // fetch default voice action
    builder.addCase(fetchDefaultVoices.pending, state => {
      state.isLoading = true;
      state.errors = null;
    });
    builder.addCase(fetchDefaultVoices.fulfilled, (state, action) => {
      state.isLoading = false;
      state.defaultVoices = action.payload?.voices ?? [];
    });
    builder.addCase(fetchDefaultVoices.rejected, (state, action) => {
      state.isLoading = false;
      state.errors = action.payload as IUnSafeObject;
    });
  },
});

const contextState = (state: AppState) => state.contextSlice;
export const contextSelector = createSelector(contextState, context => context);
export const voicesSelector = createSelector(contextState, context => context.voices);
export const voicesDefaultSelector = createSelector(contextState, context => context.defaultVoices);
export const modelsSelector = createSelector(contextState, context => context.models);

export const contextReducer = ContextSlice.reducer;
export const { resetContextState } = ContextSlice.actions;
