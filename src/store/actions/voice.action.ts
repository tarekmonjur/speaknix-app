import { createAsyncThunk } from '@reduxjs/toolkit';
import { IAuthSliceState } from '../../types';
import apiClient, { API_BASE_PREFIX } from '../api/api';

const getFilterVoices = (voices: Record<string, any>, isCommon = true) => {
  return voices.filter((voice: Record<string, any>) => voice.is_common === isCommon);
};

export const fetchVoices = createAsyncThunk('context/voices', async (payload: any, thunkAPI) => {
  try {
    const state = thunkAPI.getState() as { authSlice: IAuthSliceState };
    const accessToken = state?.authSlice?.user?.access_token ?? '';
    const response = await apiClient.request({
      method: 'get',
      url: `${API_BASE_PREFIX}/voices`,
      params: { ...payload, per_page: payload?.perPage ?? 1000, page: 1, is_user: true },
      headers: {
        Authorization: `bearer ${accessToken}`,
      },
    });

    if ((response.data.data?.voices || []).length) {
      response.data.data.voices = getFilterVoices(response.data.data?.voices, false);
    }

    return response.data;
  } catch (error) {
    console.log('failed fetch voices', error);
    return thunkAPI.rejectWithValue(error);
  }
});

export const fetchDefaultVoices = createAsyncThunk(
  'context/defaultVoice',
  async (_payload, thunkAPI) => {
    try {
      const state = thunkAPI.getState() as { authSlice: IAuthSliceState };
      const accessToken = state?.authSlice?.user?.access_token ?? '';
      const response = await apiClient.request({
        method: 'get',
        url: `${API_BASE_PREFIX}/voices`,
        params: { per_page: 2000, page: 1, is_user: false },
        headers: {
          Authorization: `bearer ${accessToken}`,
        },
      });

      const results = { ...response.data };

      if ((results.data?.voices || []).length) {
        results.data.voices = getFilterVoices(results.data?.voices, true);
      }

      return results;
    } catch (error) {
      console.log('failed fetch voices', error);
      return thunkAPI.rejectWithValue(error);
    }
  },
);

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

export const fetchLabels = createAsyncThunk('context/labels', async (_payload, thunkAPI) => {
  try {
    const state = thunkAPI.getState() as { authSlice: IAuthSliceState };
    const accessToken = state?.authSlice?.user?.access_token ?? '';
    const response = await apiClient.request({
      method: 'get',
      url: `/labels`,
      headers: {
        Authorization: `bearer ${accessToken}`,
      },
    });
    return response.data;
  } catch (error) {
    console.log('failed fetch labels', error);
    return thunkAPI.rejectWithValue(error);
  }
});

export const fetchDefaultVoiceSettings = createAsyncThunk(
  'context/defaultVoiceSettings',
  async (_payload, thunkAPI) => {
    try {
      const state = thunkAPI.getState() as { authSlice: IAuthSliceState };
      const accessToken = state?.authSlice?.user?.access_token ?? '';
      const response = await apiClient.request({
        method: 'get',
        url: `${API_BASE_PREFIX}/voices/settings/default`,
        headers: {
          Authorization: `bearer ${accessToken}`,
        },
      });
      return response.data;
    } catch (error) {
      console.log('failed fetch labels', error);
      return thunkAPI.rejectWithValue(error);
    }
  },
);

// export const fetchDefaultVoices = createAsyncThunk(
//   'context/defaultVoice',
//   async (_payload, thunkAPI) => {
//     try {
//       const response = await apiClient.get('https://api.elevenlabs.io/v1/voices');
//       return response.data;
//     } catch (error) {
//       console.log('failed fetch models', error);
//       return thunkAPI.rejectWithValue(error);
//     }
//   },
// );
