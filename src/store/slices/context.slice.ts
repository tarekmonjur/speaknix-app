import { createSelector, createSlice } from '@reduxjs/toolkit';
import { REHYDRATE } from 'redux-persist';
import { IContextSliceState } from '../../types';
import { fetchDefaultVoices, fetchModels, fetchVoices } from '../actions';
import { IUnSafeObject } from './../../types/types';
import { AppState } from './../index';

const ContextSliceName = 'contextSlice';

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
      state.defaultVoices = action.payload?.data?.voices ?? [];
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
