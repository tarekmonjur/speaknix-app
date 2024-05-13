import { EL_API_BASE_URL, EL_XI_API_KEY } from '@env';
import { createApi } from '@reduxjs/toolkit/query/react';
import RNFetchBlob from 'rn-fetch-blob';
import { reloadAuth } from '..';
import { AlertNotification, AlertType, AlertVarient } from '../../components/common';
import { IApiResponse, IAuthSliceState, ITransformResponse } from '../../types';
import { SOUND_TEMP_LOCATION, getErrorResponse } from '../../utils';
import { API_BASE_PREFIX } from '../api/api';
import { axiosBaseQuery } from './../api';

export const VoiceSlice = createApi({
  reducerPath: 'voiceSlice',
  baseQuery: axiosBaseQuery({
    baseUrl: API_BASE_PREFIX,
  }),
  endpoints(build) {
    return {
      createVoice: build.mutation({
        query: payload => {
          console.log('payload', payload);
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
          console.log('response data', response);
          AlertNotification({
            title: 'Generated Success!',
            textBody: 'Voice successfully added, Use voice to generate speech.',
            variant: AlertVarient.TOAST,
            type: AlertType.SUCCESS,
          });
          return response?.result;
        },
        transformErrorResponse: (response: IApiResponse, _meta, _arg) => {
          console.log('response error', response);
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
            const fileName = `voice-${new Date().getTime()}.mpeg`;
            const filePath = `${SOUND_TEMP_LOCATION}/${fileName}`;
            const response = await RNFetchBlob.fetch(
              config.method,
              config.url,
              config.headers,
              config.data,
            );
            console.log('response', response, response.info());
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
    };
  },
});

export const { useGenerateVoiceMutation, useCreateVoiceMutation } = VoiceSlice;
