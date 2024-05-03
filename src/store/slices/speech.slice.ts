import { createApi } from '@reduxjs/toolkit/query/react';
import { AxiosHeaders } from 'axios';
import RNFetchBlob from 'rn-fetch-blob';
import { IApiResponse, IAuthSliceState, IUnSafeObject } from '../../types';
import { API_BASE_PREFIX, API_BASE_URL } from '../api/api';
import { axiosBaseQuery } from './../api';

const extractFilenameFromContentDisposition = (contentDisposition: string) => {
  const matches = /filename=(.*)/.exec(contentDisposition);
  let fileName;
  if (matches && matches.length > 1) {
    fileName = matches[1];
  }

  fileName = `voice-${new Date().getTime()}-${fileName ?? '.mpeg'}`;
  return fileName;
};

const convertBlobToBase64 = async (blob: Blob) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(blob);
    reader.onload = () => {
      const base64Data = reader.result?.split(',')[1]; // Extract base64 data from the result
      // const base64Data = reader.result;
      resolve(base64Data);
    };
    reader.onerror = error => {
      console.log('blobToBase64', error);
      reject(error);
    };
  });
};

const DEFAULT_VOICE_SETTING = {
  stability: 0.5,
  similarity_boost: 0.5,
  style: 0,
  use_speaker_boost: true,
};

interface IResponse {
  result: IApiResponse | string;
  headers: AxiosHeaders;
  status: number;
}

export const SpeechSlice = createApi({
  reducerPath: 'speechSlice',
  baseQuery: axiosBaseQuery({
    baseUrl: API_BASE_PREFIX,
  }),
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
        transformResponse: async (response: IResponse, meta, arg) => {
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
        transformErrorResponse: (response: IApiResponse, meta, arg) => {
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
          if (!body?.voice_settings) {
            body.voice_settings = DEFAULT_VOICE_SETTING;
          }

          const state = api.getState() as { authSlice: IAuthSliceState };
          const accessToken = state?.authSlice?.user?.access_token ?? '';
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
            const fileName = `voice-${new Date().getTime()}-${voiceId}.mp3`;
            const filePath = `${RNFetchBlob.fs.dirs.DocumentDir}/${fileName}`;
            const response = await RNFetchBlob.fetch(
              config.method,
              config.url,
              config.headers,
              config.data,
            );
            console.log('response', response);
            let status = response.info().status;
            if (status === 200) {
              const base64Ddata = response.base64();
              await RNFetchBlob.fs.writeFile(filePath, base64Ddata, 'base64');
            }
            if (status === 402) {
              const result = JSON.parse(response.data);
              result.error =
                'You exceeded your current quota, please check your plan and billing details.';
              return { error: result };
            }
            console.log('filePath', filePath);
            return { data: { filePath, fileName } };
          } catch (error) {
            console.error('failed generate voice:', error);
            return { error };
          }
        },
      }),
    };
  },
});

export const moveFileToDownloadFolder = async (
  sourcePath: string,
  destinationFolder: string = 'speaknix',
) => {
  try {
    // Get the path of the destination folder
    const destinationPath = `${RNFetchBlob.fs.dirs.DownloadDir}/${destinationFolder}`;

    // Check if the destination folder exists, create it if it doesn't
    const isDirExists = await RNFetchBlob.fs.isDir(destinationPath);
    if (!isDirExists) {
      await RNFetchBlob.fs.mkdir(destinationPath);
    }

    // Move the file from the source path to the destination folder
    const fileName = sourcePath.split('/').pop(); // Extract file name from the source path
    const destinationFilePath = `${destinationPath}/${fileName}`;
    await RNFetchBlob.fs.mv(sourcePath, destinationFilePath);

    console.log(sourcePath, 'File moved successfully:', destinationFilePath);
    return {
      success: true,
      filePath: destinationFilePath,
      message: `File download location: ${destinationFilePath}`,
    };
  } catch (error) {
    console.error('Error moving file:', error);
    const errors = error as unknown as IUnSafeObject;
    const errorMessage: string = String(errors?.message ?? 'Failed to download. Try again.');
    return { success: false, filePath: null, message: errorMessage };
  }
};

export const removeFileFromCacheFolder = async (filePath: string) => {
  try {
    // Check if the file exists before attempting to remove it
    const isFileExists = await RNFetchBlob.fs.exists(filePath);
    if (isFileExists) {
      // Remove the file
      await RNFetchBlob.fs.unlink(filePath);
      console.log('File removed successfully:', filePath);
    } else {
      console.log('File does not exist:', filePath);
    }
  } catch (error) {
    console.error('Error removing file:', error);
  }
};

export const { useGenerateSpeechFromTextMutation } = SpeechSlice;
