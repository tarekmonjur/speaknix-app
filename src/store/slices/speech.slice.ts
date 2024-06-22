import { createApi } from '@reduxjs/toolkit/query/react';
import RNFetchBlob from 'rn-fetch-blob';
import { reloadAuth } from '..';
import { AlertNotification, AlertType, AlertVarient } from '../../components/common';
import {
  IApiResponse,
  IAuthSliceState,
  IContextSliceState,
  IQueryParams,
  ITransformResponse,
  IUnSafeObject,
} from '../../types';
import {
  AUDIO_EXTENSION,
  DEFAULT_VOICE_SETTING,
  SOUND_TEMP_LOCATION,
  convertBlobToBase64,
  extractFilenameFromContentDisposition,
  getErrorResponse,
} from '../../utils';
import { API_BASE_PREFIX, API_BASE_URL } from '../api/api';
import { axiosBaseQuery } from './../api';

export const SpeechSlice = createApi({
  reducerPath: 'speechSlice',
  baseQuery: axiosBaseQuery({
    baseUrl: API_BASE_PREFIX,
  }),
  tagTypes: ['SpeechHistory'],
  endpoints(build) {
    return {
      generateSpeechFromTextOld: build.mutation({
        query: ({ voiceId, body, headers }) => {
          if (!body?.voice_settings) {
            body.voice_settings = DEFAULT_VOICE_SETTING;
          }

          return {
            url: `/text-to-speech/${voiceId}`,
            method: 'post',
            data: body,
            extraConfig: {
              responseType: 'json',
            },
            headers: {
              Accept: 'audio/mpeg, audio/mp3, application/json',
              ...headers,
            },
          };
        },
        extraOptions: {},
        transformResponse: async (response: ITransformResponse, _meta, _arg) => {
          // console.log('response data', response, meta, arg);
          const contentDisposition = response.headers['content-disposition'] as string;
          const fileName = extractFilenameFromContentDisposition(contentDisposition);
          const filePath = `${RNFetchBlob.fs.dirs.DocumentDir}/${fileName}`;
          try {
            const base64Ddata = (await convertBlobToBase64(
              response?.result as unknown as Blob,
            )) as string;
            await RNFetchBlob.fs.writeFile(filePath, base64Ddata, 'base64');
          } catch (error) {
            console.error('failed file write:', error);
          }
          return {
            fileName,
            filePath,
          };
        },
        transformErrorResponse: (response: IApiResponse, _meta, _arg) => {
          // console.log('response error', response, meta, arg);
          if (response.status === 402) {
            response.error =
              'You exceeded your current quota, please check your plan and billing details.';
          }
          return response;
        },
      }),

      generateSpeechFromText: build.mutation({
        queryFn: async ({ voiceId, body }, api) => {
          const { authSlice, contextSlice } = api.getState() as {
            authSlice: IAuthSliceState;
            contextSlice: IContextSliceState;
          };
          if (!body?.voice_settings) {
            body.voice_settings = contextSlice.defaultVoiceSettings ?? DEFAULT_VOICE_SETTING;
          }

          const accessToken = authSlice?.user?.access_token ?? '';
          const config = {
            url: `${API_BASE_URL}${API_BASE_PREFIX}/text-to-speech/${voiceId}`,
            method: 'POST',
            data: JSON.stringify(body),
            headers: {
              Accept: 'audio/mpeg, audio/mp3, application/json',
              'Content-Type': 'application/json',
              Authorization: `bearer ${accessToken}`,
            },
          };

          try {
            const fileName = `speech-${voiceId}-${new Date().getTime()}${AUDIO_EXTENSION}`;
            const filePath = `${SOUND_TEMP_LOCATION}/${fileName}`;
            const response = await RNFetchBlob.fetch(
              config.method,
              config.url,
              config.headers,
              config.data,
            );
            // console.log('response', response, response.info());
            const status = response.info().status;
            if (status === 200 || status === 201) {
              const base64Ddata = response.base64();
              await RNFetchBlob.fs.writeFile(filePath, base64Ddata, 'base64');
              AlertNotification({
                title: 'Generated Success!',
                textBody: 'Speech successfully generated. Press download button to save it.',
                variant: AlertVarient.TOAST,
                type: AlertType.SUCCESS,
              });
              return { data: { filePath, fileName } };
            }

            const result = JSON.parse(response.data);
            const errors = getErrorResponse(status, result);
            if (status === 401) {
              api.dispatch(reloadAuth(true));
            }
            return { error: errors };
          } catch (error) {
            console.error('failed generate voice:', error);
            let errors = error as unknown as IApiResponse;
            const status = errors?.status ?? 500;
            errors = getErrorResponse(status, errors);
            if (status === 401) {
              api.dispatch(reloadAuth(true));
            }
            return { error: errors };
          }
        },
      }),

      generateSpeechFromSpeech: build.mutation({
        queryFn: async ({ voiceId, body }, api) => {
          const { authSlice, contextSlice } = api.getState() as {
            authSlice: IAuthSliceState;
            contextSlice: IContextSliceState;
          };
          if (!body?.voice_settings) {
            body.voice_settings = contextSlice.defaultVoiceSettings ?? DEFAULT_VOICE_SETTING;
          }

          const accessToken = authSlice?.user?.access_token ?? '';
          const config = {
            url: `${API_BASE_URL}${API_BASE_PREFIX}/speech-to-speech/${voiceId}`,
            method: 'POST',
            data: JSON.stringify(body),
            headers: {
              Accept: 'audio/mpeg, audio/mp3, application/json',
              'Content-Type': 'application/json',
              Authorization: `bearer ${accessToken}`,
            },
          };

          try {
            const fileName = `speech-${voiceId}-${new Date().getTime()}${AUDIO_EXTENSION}`;
            const filePath = `${SOUND_TEMP_LOCATION}/${fileName}`;
            const response = await RNFetchBlob.fetch(
              config.method,
              config.url,
              config.headers,
              config.data,
            );
            // console.log('response', response, response.info());
            const status = response.info().status;
            if (status === 200 || status === 201) {
              const base64Ddata = response.base64();
              await RNFetchBlob.fs.writeFile(filePath, base64Ddata, 'base64');
              AlertNotification({
                title: 'Generated Success!',
                textBody: 'Speech successfully generated. Press download button to save it.',
                variant: AlertVarient.TOAST,
                type: AlertType.SUCCESS,
              });
              return { data: { filePath, fileName } };
            }

            const result = JSON.parse(response.data);
            const errors = getErrorResponse(status, result);
            if (status === 401) {
              api.dispatch(reloadAuth(true));
            }
            return { error: errors };
          } catch (error) {
            console.error('failed generate voice:', error);
            let errors = error as unknown as IApiResponse;
            const status = errors?.status ?? 500;
            errors = getErrorResponse(status, errors);
            if (status === 401) {
              api.dispatch(reloadAuth(true));
            }
            return { error: errors };
          }
        },
        invalidatesTags: ['SpeechHistory'],
      }),

      getSpeechHistory: build.query<IUnSafeObject<any>, IQueryParams>({
        query: ({ page, perPage = 10, refetch = false }: IQueryParams) => {
          return {
            url: '/history',
            method: 'get',
            params: { page, per_page: perPage, is_api: false, refetch },
            headers: {
              accept: 'application/json',
              'Content-Type': 'application/json',
            },
          };
        },
        // keepUnusedDataFor: 10,
        transformResponse: async (response: ITransformResponse, _meta, _arg) => {
          return response?.result as IApiResponse;
        },
        serializeQueryArgs: args => {
          return args?.endpointName;
        },
        merge: (currentCache, newItems, { arg }) => {
          const { page } = arg;
          if (page === 1) {
            return newItems;
          }
          const updatedData = [
            ...(currentCache?.data?.history ?? []).filter(
              (existingItem: IUnSafeObject) =>
                !(newItems?.data?.history ?? []).some(
                  (newItem: IUnSafeObject) =>
                    newItem.history_item_id === existingItem.history_item_id,
                ),
            ),
            ...newItems.data,
          ];
          currentCache.pagination = newItems?.pagination;
          currentCache.data.count = newItems?.data?.count;
          currentCache.data.history = updatedData;
          return currentCache;
        },
        forceRefetch({ currentArg, previousArg }) {
          if (currentArg?.refetch) {
            return true;
          }
          return currentArg?.page !== previousArg?.page;
        },
        providesTags: ['SpeechHistory'],
      }),

      getSpeechAudio: build.mutation({
        queryFn: async ({ historyId }, api) => {
          const { authSlice } = api.getState() as {
            authSlice: IAuthSliceState;
            contextSlice: IContextSliceState;
          };

          const accessToken = authSlice?.user?.access_token ?? '';
          const config = {
            url: `${API_BASE_URL}${API_BASE_PREFIX}/history/${historyId}/audio`,
            method: 'GET',
            headers: {
              Accept: 'audio/mpeg, audio/mp3, application/json',
              'Content-Type': 'application/json',
              Authorization: `bearer ${accessToken}`,
            },
          };

          try {
            // const fileName = `speech-${historyId}-${new Date().getTime()}${AUDIO_EXTENSION}`;
            const fileName = `speech-${historyId}${AUDIO_EXTENSION}`;
            const filePath = `${SOUND_TEMP_LOCATION}/${fileName}`;
            const response = await RNFetchBlob.fetch(config.method, config.url, config.headers);
            // console.log('response', response, response.info());
            const status = response.info().status;
            if (status === 200) {
              const base64Ddata = response.base64();
              await RNFetchBlob.fs.writeFile(filePath, base64Ddata, 'base64');
              return { data: { filePath, fileName, historyId } };
            }

            const result = JSON.parse(response.data);
            const errors = getErrorResponse(status, result);
            if (status === 401) {
              api.dispatch(reloadAuth(true));
            }
            const errorMessage =
              status === 400 ? errors?.error : errors?.message + ', Operation Failed.';
            AlertNotification({
              title: 'Something Wrong!',
              textBody: errorMessage,
              variant: AlertVarient.TOAST,
              type: AlertType.DANGER,
            });
            return { error: errors };
          } catch (error) {
            let errors = error as unknown as IApiResponse;
            const status = errors?.status ?? 500;
            errors = getErrorResponse(status, errors);
            if (status === 401) {
              api.dispatch(reloadAuth(true));
            }
            const errorMessage =
              status === 400 ? errors?.error : errors?.message + ', Operation Failed.';
            AlertNotification({
              title: 'Something Wrong!',
              textBody: errorMessage,
              variant: AlertVarient.TOAST,
              type: AlertType.DANGER,
            });
            return { error: errors };
          }
        },
      }),

      deleteSpeech: build.mutation({
        query: (historyId: string) => {
          return {
            url: `/history/${historyId}`,
            method: 'delete',
            headers: {
              accept: 'application/json',
              'Content-Type': 'application/json',
            },
            extraConfig: {
              responseType: 'json',
            },
          };
        },
        invalidatesTags: ['SpeechHistory'],
        transformResponse: async (response: ITransformResponse, _meta, _arg) => {
          AlertNotification({
            title: 'Deleted Success!',
            textBody: 'Speech successfully deleted.',
            variant: AlertVarient.TOAST,
            type: AlertType.SUCCESS,
          });
          return response?.result;
        },
        transformErrorResponse: (response: IApiResponse, _meta, _arg) => {
          AlertNotification({
            title: response.message,
            textBody: response.error,
            variant: AlertVarient.TOAST,
            type: AlertType.DANGER,
          });
          return response;
        },
      }),
    };
  },
});

export const {
  useGenerateSpeechFromTextMutation,
  useGetSpeechHistoryQuery,
  useGetSpeechAudioMutation,
  useDeleteSpeechMutation,
  useGenerateSpeechFromSpeechMutation,
} = SpeechSlice;
