import { createApi } from '@reduxjs/toolkit/query/react';
import { AxiosHeaders } from 'axios';
import RNFetchBlob from 'rn-fetch-blob';
import { IApiResponse, IUnSafeObject } from '../../types';
import { API_BASE_PREFIX } from '../api/api';
import { axiosBaseQuery } from './../api';

const extractFilenameFromContentDisposition = (contentDisposition: string) => {
  const matches = /filename=(.*)/.exec(contentDisposition);
  if (matches && matches.length > 1) {
    return matches[1];
  } else {
    return `voice-'${new Date().getTime()}`;
  }
};

const blobToBase64 = (blob: Blob) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const base64Data = reader.result?.split(',')[1]; // Extract base64 data from the result
      resolve(base64Data);
    };
    reader.onerror = error => {
      console.log('blobToBase64', error);
      reject(error);
    };
    reader.readAsDataURL(blob);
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
      generateSpeechFromText: build.mutation({
        query: ({ voiceId, body, headers }) => {
          if (!body?.voice_settings) {
            body.voice_settings = DEFAULT_VOICE_SETTING;
          }

          return {
            url: `/text-to-speech/${voiceId}`,
            method: 'post',
            data: body,
            extraConfig: {
              responseType: 'blob',
            },
            headers,
          };
        },
        extraOptions: {},
        transformResponse: async (response: IResponse, meta, arg) => {
          console.log('response', response, meta, arg);
          const contentDisposition = response.headers['content-disposition'] as string;
          const fileName = extractFilenameFromContentDisposition(contentDisposition);
          // const filePath = `${RNFetchBlob.fs.dirs.CacheDir}/${fileName}`;
          const filePath = `${RNFetchBlob.fs.dirs.DownloadDir}/${fileName}`;
          console.log('filePath:', filePath);
          const base64Ddata = (await blobToBase64(response?.result as unknown as Blob)) as string;
          console.log('got base64 data');
          await RNFetchBlob.fs.writeFile(filePath, base64Ddata, 'base64');
          return {
            fileName,
            filePath,
          };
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

export const { useGenerateSpeechFromTextMutation } = SpeechSlice;
