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

const blobToBase64 = async (blob: Blob) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(blob);
    reader.onload = () => {
      // const base64Data = reader.result?.split(',')[1]; // Extract base64 data from the result
      const base64Data = reader.result;
      resolve(base64Data);
    };
    reader.onerror = error => {
      console.log('blobToBase64', error);
      reject(error);
    };
  });
};

const convertBlobToBase64 = async blob => {
  if (!blob) {
    throw new Error('Invalid blob data provided');
  }

  return new Promise((resolve, reject) => {
    const chunkSize = 1024 * 1024; // 1 MB chunks
    let base64Data = '';

    const reader = new FileReader();
    // Start reading the first chunk
    reader.readAsDataURL(blob.slice(0, chunkSize));

    reader.onloadend = () => {
      base64Data += reader.result; // Append chunk to base64 string
      if (base64Data.length >= blob.size) {
        // All chunks processed, return final base64 data
        return resolve(base64Data);
      } else {
        // Read next chunk
        const sliceStart = base64Data.length;
        const sliceEnd = Math.min(sliceStart + chunkSize, blob.size);
        reader.readAsDataURL(blob.slice(sliceStart, sliceEnd));
      }
    };
    reader.onerror = error => reject(error);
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
            headers: {
              Accept: 'audio/mpeg, application/json',
            },
          };
        },
        extraOptions: {},
        transformResponse: async (response: IResponse, meta, arg) => {
          // console.log('response data', response, meta, arg);
          const contentDisposition = response.headers['content-disposition'] as string;
          const fileName = extractFilenameFromContentDisposition(contentDisposition);
          const filePath = `${RNFetchBlob.fs.dirs.CacheDir}/${fileName}`;
          try {
            console.log('base64Ddata:');
            const base64Ddata = (await convertBlobToBase64(
              response?.result as unknown as Blob,
            )) as string;
            console.log('base64Ddata===============================================');
            await RNFetchBlob.fs.writeFile(filePath, base64Ddata, 'base64');
            console.log('done===============================================');
          } catch (error) {
            console.error('failed file write:', error);
          }
          console.log('filePath:', filePath);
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
