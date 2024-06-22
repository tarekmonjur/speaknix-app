import { createSelector, createSlice } from '@reduxjs/toolkit';
import { REHYDRATE } from 'redux-persist';
import { IContextSliceState } from '../../types';
import { VOICE_PARAMETERS } from '../../utils';
import {
  fetchDefaultVoiceSettings,
  fetchDefaultVoices,
  fetchLabels,
  fetchModels,
  fetchVoices,
} from '../actions';
import { IUnSafeObject } from './../../types/types';
import { AppState } from './../index';

const ContextSliceName = 'contextSlice';

const initialState: IContextSliceState = {
  voices: null,
  models: null,
  defaultVoices: null,
  defaultVoiceSettings: null,
  labels: null,
  voiceParameters: VOICE_PARAMETERS,
  isLoading: {},
  errors: null,
};

export const ContextSlice = createSlice({
  name: ContextSliceName,
  initialState,
  reducers: {
    resetContextState(state, _action) {
      state.voices = initialState.voices;
      state.models = initialState.models;
      state.defaultVoices = initialState.defaultVoices;
      state.isLoading = initialState.isLoading;
      state.errors = initialState.errors;
    },
  },
  extraReducers: builder => {
    builder.addCase(REHYDRATE, (state, _action) => {
      // console.log('ContextSlice REHYDRATE', { state, _action });
      if (state.voices === null || state.models === null) {
        state.voices = null;
        state.models = null;
      }
    });

    // fetch voices action
    builder.addCase(fetchVoices.pending, state => {
      state.isLoading.voices = true;
      state.errors = null;
    });
    builder.addCase(fetchVoices.fulfilled, (state, action) => {
      state.isLoading.voices = false;
      state.voices = action.payload?.data?.voices ?? [];
    });
    builder.addCase(fetchVoices.rejected, (state, action) => {
      state.isLoading.voices = false;
      state.errors = action.payload as IUnSafeObject;
    });

    // fetch models action
    builder.addCase(fetchModels.pending, state => {
      state.isLoading.models = true;
      state.errors = null;
    });
    builder.addCase(fetchModels.fulfilled, (state, action) => {
      state.isLoading.models = false;
      state.models = action.payload?.data?.models ?? [];
    });
    builder.addCase(fetchModels.rejected, (state, action) => {
      state.isLoading.models = false;
      state.errors = action.payload as IUnSafeObject;
    });

    // fetch default voice action
    builder.addCase(fetchDefaultVoices.pending, state => {
      state.isLoading.defaultVoices = true;
      state.errors = null;
    });
    builder.addCase(fetchDefaultVoices.fulfilled, (state, action) => {
      state.isLoading.defaultVoices = false;
      state.defaultVoices = action.payload?.data?.voices ?? [];
    });
    builder.addCase(fetchDefaultVoices.rejected, (state, action) => {
      state.isLoading.defaultVoices = false;
      state.errors = action.payload as IUnSafeObject;
    });

    // fetch voice labels action
    builder.addCase(fetchLabels.pending, state => {
      state.isLoading.labels = true;
      state.errors = null;
    });
    builder.addCase(fetchLabels.fulfilled, (state, action) => {
      state.isLoading.labels = false;
      state.labels = action.payload?.data?.labels ?? [];
    });
    builder.addCase(fetchLabels.rejected, (state, action) => {
      state.isLoading.labels = false;
      state.errors = action.payload as IUnSafeObject;
    });

    // fetch default voice settings action
    builder.addCase(fetchDefaultVoiceSettings.pending, state => {
      state.isLoading.defaultVoiceSettings = true;
      state.errors = null;
    });
    builder.addCase(fetchDefaultVoiceSettings.fulfilled, (state, action) => {
      state.isLoading.defaultVoiceSettings = false;
      state.defaultVoiceSettings = action.payload?.data ?? [];
    });
    builder.addCase(fetchDefaultVoiceSettings.rejected, (state, action) => {
      state.isLoading.defaultVoiceSettings = false;
      state.errors = action.payload as IUnSafeObject;
    });
  },
});

const contextState = (state: AppState) => state.contextSlice;
export const contextSelector = createSelector(contextState, context => context);
export const contextLoadingSelector = createSelector(
  contextState,
  context => context.isLoading as IUnSafeObject<boolean>,
);
export const voicesSelector = createSelector(contextState, context => context.voices);
export const voicesDefaultSelector = createSelector(contextState, context => context.defaultVoices);
export const modelsSelector = createSelector(contextState, context => context.models);
export const labelsSelector = createSelector(contextState, context => context.labels);
export const voiceParametersSelector = createSelector(
  contextState,
  context => context.voiceParameters,
);
export const defaultVoiceSettingsSelector = createSelector(
  contextState,
  context => context.defaultVoiceSettings,
);

export const contextReducer = ContextSlice.reducer;
export const { resetContextState } = ContextSlice.actions;
