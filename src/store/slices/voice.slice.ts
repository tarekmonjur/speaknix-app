import { EL_API_BASE_URL, EL_XI_API_KEY } from '@env';
import { createApi } from '@reduxjs/toolkit/query/react';
import RNFetchBlob from 'rn-fetch-blob';
import { reloadAuth } from '..';
import { AlertNotification, AlertType, AlertVarient } from '../../components/common';
import { IApiResponse, IAuthSliceState, IContextSliceState, ITransformResponse, IUnSafeObject } from '../../types';
import { SOUND_TEMP_LOCATION, getErrorResponse } from '../../utils';
import { API_BASE_PREFIX, API_BASE_URL } from '../api/api';
import { axiosBaseQuery } from './../api';

export const VoiceSlice = createApi({
  reducerPath: 'voiceSlice',
  baseQuery: axiosBaseQuery({
    baseUrl: API_BASE_PREFIX,
  }),
  tagTypes: ['CreateVoice', 'LibraryVoice'],
  endpoints(build) {
    return {
      createVoice: build.mutation({
        query: payload => {
          const formData = new FormData();
          for (const key in payload) {
            formData.append(key, payload[key]);
            // if (key !== 'files') {
            //   formData.append(key, payload[key]);
            // } else {
            //   const files = payload[key];
            //   for (const file of files) {
            //     formData.append('files', {
            //       uri: file?.uri,
            //       type: file.type,
            //       name: file?.name,
            //     });
            //   }
            // }
          }
          return {
            url: '/voices/add',
            method: 'post',
            data: formData,
            headers: {
              accept: 'application/json',
              'Content-Type': 'multipart/form-data',
            },
          };
        },
        transformResponse: async (response: ITransformResponse, _meta, _arg) => {
          AlertNotification({
            title: 'Generated Success!',
            textBody: 'Voice successfully added, Use voice to generate speech.',
            variant: AlertVarient.TOAST,
            type: AlertType.SUCCESS,
          });
          return response?.result;
        },
        transformErrorResponse: (response: IApiResponse, _meta, _arg) => {
          console.log(response);
          AlertNotification({
            title: response.message,
            textBody: response.error,
            variant: AlertVarient.TOAST,
            type: AlertType.DANGER,
          });
          return response;
        },
      }),

      getVoice: build.mutation({
        query: voiceId => {
          return {
            url: `/voices/${voiceId}`,
            method: 'get',
            headers: {
              accept: 'application/json',
              'Content-Type': 'application/json',
            },
          };
        },
        transformResponse: async (response: ITransformResponse, _meta, _arg) => {
          return response?.result as IApiResponse;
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

      editVoice: build.mutation({
        query: payload => {
          const formData = new FormData();
          for (const key in payload) {
            formData.append(key, payload[key]);
          }
          const paramData = { ...payload, files: null };
          return {
            url: `/voices/${payload?.voice_id}}/edit`,
            method: 'post',
            data: formData,
            params: paramData,
            headers: {
              accept: 'application/json',
              'Content-Type': 'multipart/form-data',
            },
          };
        },
        transformResponse: async (response: ITransformResponse, _meta, _arg) => {
          AlertNotification({
            title: 'Updated Success!',
            textBody: 'Voice successfully updated, Use voice to generate speech.',
            variant: AlertVarient.TOAST,
            type: AlertType.SUCCESS,
          });
          return response?.result;
        },
        transformErrorResponse: (response: IApiResponse, _meta, _arg) => {
          console.log(response);
          AlertNotification({
            title: response.message,
            textBody: response.error,
            variant: AlertVarient.TOAST,
            type: AlertType.DANGER,
          });
          return response;
        },
      }),

      generateVoice: build.mutation({
        queryFn: async ({ body }, api) => {
          const state = api.getState() as { authSlice: IAuthSliceState };
          const accessToken = state?.authSlice?.user?.access_token ?? '';
          const config = {
            url: `${EL_API_BASE_URL}/voice-generation/generate-voice`,
            method: 'POST',
            data: JSON.stringify(body),
            headers: {
              'Content-Type': 'application/json',
              // Authorization: `bearer ${accessToken}`,
              'xi-api-key': EL_XI_API_KEY,
            },
          };

          try {
            const fileName = `generate-voice-${new Date().getTime()}.mpeg`;
            const filePath = `${SOUND_TEMP_LOCATION}/${fileName}`;
            const response = await RNFetchBlob.fetch(
              config.method,
              config.url,
              config.headers,
              config.data,
            );
            const status = response.info().status;
            if (status === 200 || status === 201) {
              const base64Ddata = response.base64();
              await RNFetchBlob.fs.writeFile(filePath, base64Ddata, 'base64');
              AlertNotification({
                title: 'Generated Success!',
                textBody: 'Voice successfully generated, Press created button to add your voice.',
                variant: AlertVarient.TOAST,
                type: AlertType.SUCCESS,
              });
              return { data: { filePath, fileName } };
            }

            const result = JSON.parse(response.data);
            const errors = getErrorResponse(status, result);
            AlertNotification({
              title: errors.message,
              textBody: errors.error,
              variant: AlertVarient.DIALOG,
              type: AlertType.DANGER,
              button: 'close',
            });
            if (status === 401) {
              api.dispatch(reloadAuth(true));
            }
            return { error: errors };
          } catch (error) {
            console.error('failed generate voice:', error);
            let errors = error as unknown as IApiResponse;
            const status = errors?.status ?? 500;
            errors = getErrorResponse(status, errors);
            AlertNotification({
              title: errors?.message,
              textBody: (errors?.message ?? 'Generate voice failed') as string,
              variant: AlertVarient.DIALOG,
              type: AlertType.DANGER,
              button: 'close',
            });
            if (status === 401) {
              api.dispatch(reloadAuth(true));
            }
            return { error: errors };
          }
        },
      }),

      getVoiceLibrary: build.query<IUnSafeObject<any>, number>({
        query: page => {
          return {
            url: `${EL_API_BASE_URL}/shared-voices`,
            method: 'get',
            params: { page },
            headers: {
              accept: 'application/json',
              'Content-Type': 'application/json',
              'xi-api-key': EL_XI_API_KEY,
            },
          };
        },
        keepUnusedDataFor: 0,
        transformResponse: async (response: ITransformResponse, _meta, _arg) => {
          console.log('res', response?.result);
          return response?.result as IApiResponse;
        },
        transformErrorResponse: (response: IApiResponse, _meta, _arg) => {
          console.log('error', response);
          return response;
        },
        serializeQueryArgs: args => {
          return args?.endpointName;
        },
        merge: (currentCache, newItems) => {
          if (newItems?.voices) {
            currentCache.has_more = newItems?.has_more;
            currentCache.last_sort_id = newItems?.last_sort_id;
            currentCache?.voices.push(...newItems?.voices);
            return currentCache;
          }
        },
        forceRefetch({ currentArg, previousArg }) {
          return currentArg !== previousArg;
        },
        providesTags: ['LibraryVoice'],
      }),

      deleteVoice: build.mutation({
        query: voiceId => {
          return {
            url: `/voices/${voiceId}`,
            method: 'delete',
            params: { voice_id: voiceId },
            headers: {
              accept: 'application/json',
            },
          };
        },
        transformResponse: async (response: ITransformResponse, _meta, _arg) => {
          AlertNotification({
            title: 'Deleted Success!',
            textBody: 'Voice successfully deleted.',
            variant: AlertVarient.TOAST,
            type: AlertType.SUCCESS,
          });
          return response?.result;
        },
        transformErrorResponse: (response: IApiResponse, _meta, _arg) => {
          console.log(response);
          AlertNotification({
            title: response.message,
            textBody: response.error,
            variant: AlertVarient.TOAST,
            type: AlertType.DANGER,
          });
          return response;
        },
      }),

      getVoiceAudio: build.mutation({
        queryFn: async ({ voiceId }, api) => {
          const { authSlice } = api.getState() as {
            authSlice: IAuthSliceState;
            contextSlice: IContextSliceState;
          };

          const accessToken = authSlice?.user?.access_token ?? '';
          const config = {
            url: `${API_BASE_URL}${API_BASE_PREFIX}/voices/${voiceId}/samples/audio`,
            method: 'GET',
            headers: {
              Accept: 'audio/mpeg, audio/mp3, application/json',
              'Content-Type': 'application/json',
              Authorization: `bearer ${accessToken}`,
            },
          };

          try {
            const fileName = `generate-voice-${new Date().getTime()}.mpeg`;
            const filePath = `${SOUND_TEMP_LOCATION}/${fileName}`;
            const response = await RNFetchBlob.fetch(config.method, config.url, config.headers);
            // console.log('response', response, response.info());
            const status = response.info().status;
            if (status === 200) {
              const base64Ddata = response.base64();
              await RNFetchBlob.fs.writeFile(filePath, base64Ddata, 'base64');
              return { data: { filePath, fileName } };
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
    };
  },
});

export const {
  useGenerateVoiceMutation,
  useCreateVoiceMutation,
  useGetVoiceLibraryQuery,
  useDeleteVoiceMutation,
  useEditVoiceMutation,
  useGetVoiceMutation,
  useGetVoiceAudioMutation,
} = VoiceSlice;
