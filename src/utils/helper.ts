import { NavigationProp } from '@react-navigation/native';
import { Platform } from 'react-native';
import { Dialog } from 'react-native-alert-notification';
import RNFetchBlob from 'rn-fetch-blob';
import { AlertNotification, AlertType, AlertVarient } from '../components/common';
import { IApiResponse, IUnSafeObject } from '../types';
import { AUDIO_EXTENSION, ERROR_402_TEXT } from './const';

export const getErrorResponse = (status: number, respData: IApiResponse | IUnSafeObject) => {
  if (status === 422) {
    return {
      status,
      error: 'Validation Failed',
      message: 'Validation Error',
      success: false,
      data: respData?.data ?? null,
    } as IApiResponse;
  }

  if (status === 402) {
    return {
      status,
      error: ERROR_402_TEXT,
      message: (respData?.message ?? 'Operation Failed!!') as string,
      success: false,
      data: respData?.data ?? null,
    };
  }

  const errorMessage = 'Something Wrong. Please retry again!';
  if (respData?.data && respData?.status) {
    const errors = (respData?.data ?? respData) as IApiResponse;
    if (status === 401 || respData?.status === 401) {
      errors.error = errorMessage;
    }
    return errors;
  }

  const { statusText, code } = respData as unknown as IUnSafeObject;
  return {
    status,
    error: status === 401 ? errorMessage : respData?.error ?? null,
    message: respData?.message || statusText || code || 'Error!!',
    success: false,
    data: respData?.data ?? null,
  } as IApiResponse;
};

export const extractFilenameFromContentDisposition = (contentDisposition: string) => {
  const matches = /filename=(.*)/.exec(contentDisposition);
  let fileName;
  if (matches && matches.length > 1) {
    fileName = matches[1];
  }

  fileName = `voice-${new Date().getTime()}-${fileName ?? AUDIO_EXTENSION}`;
  return fileName;
};

export const convertBlobToBase64 = async (blob: Blob) => {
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

const actualDownload = (fileName, downloadUrl) => {
  const { dirs } = RNFetchBlob.fs;
  const dirToSave = Platform.OS === 'ios' ? dirs.DocumentDir : dirs.DownloadDir;
  const config = {
    fileCache: true,
    addAndroidDownloads: {
      useDownloadManager: true,
      notification: true,
      mediaScannable: true,
      title: fileName,
      path: `${dirs.DownloadDir}/${fileName}`,
    },
    useDownloadManager: true,
    notification: true,
    mediaScannable: true,
    title: fileName,
    path: `${dirToSave}/${fileName}`,
  };
  const configOptions = Platform.select({
    ios: config,
    android: config,
  });

  RNFetchBlob.config(configOptions || {})
    .fetch('GET', downloadUrl, {})
    .then(res => {
      if (Platform.OS === 'ios') {
        RNFetchBlob.fs.writeFile(config.path, res.data, 'base64');
        RNFetchBlob.ios.previewDocument(config.path);
      }
      if (Platform.OS === 'android') {
        console.log('file downloaded');
      }
    })
    .catch(err => {
      console.log('failed Download', err);
    });
};

export const moveFileToDownloadFolder = async (sourcePath: string) => {
  try {
    // Get the path of the destination folder
    // const browseFile = await DocumentPicker.pickDirectory();
    // console.log({ browseFile }, sourcePath);
    // const destinationPath = browseFile?.uri;
    // const destinationPath =
    //   browseFile?.uri.split('file://')[1] ||
    //   `${RNFetchBlob.fs.dirs.DocumentDir}`;

    const { dirs } = RNFetchBlob.fs;
    const destinationPath = Platform.OS === 'ios' ? dirs.DocumentDir : dirs.DownloadDir;
    const isDirExists = await RNFetchBlob.fs.isDir(destinationPath);
    if (!isDirExists) {
      await RNFetchBlob.fs.mkdir(destinationPath);
    }

    const fileName = sourcePath.split('/').pop(); // Extract file name from the source path
    const destinationFilePath = `${destinationPath}/${fileName}`;

    // const isFileExists = await RNFetchBlob.fs.exists(sourcePath);
    // console.log({isFileExists, sourcePath, destinationFilePath});
    // actualDownload(fileName, 'file://'+sourcePath);

    if (Platform.OS === 'ios') {
      // AlertNotification({
      //   title: 'Download Success',
      //   textBody: `Download Filename: ${fileName}`,
      //   variant: AlertVarient.TOAST,
      //   type: AlertType.SUCCESS,
      // });
      // RNFetchBlob.ios.openDocument(sourcePath);
      const timeout = setTimeout(() => {
        // Toast.hide();
        RNFetchBlob.ios.previewDocument(sourcePath);
        // RNFetchBlob.ios.openDocument(sourcePath);
        clearTimeout(timeout);
      }, 1000);
    } else {
      await RNFetchBlob.fs.cp(sourcePath, destinationFilePath);
      AlertNotification({
        title: 'Download Success',
        textBody: `Download Filename: ${fileName}`,
        variant: AlertVarient.TOAST,
        type: AlertType.SUCCESS,
      });
    }

    console.log(sourcePath, 'File moved successfully:', destinationFilePath);
  } catch (error) {
    console.error('Error moving file:', error);
    const errors = error as unknown as IUnSafeObject;
    const errorMessage: string = String(errors?.message ?? 'Failed to download. Try again.');
    AlertNotification({
      title: 'Download Failed',
      textBody: errorMessage,
      variant: AlertVarient.TOAST,
      type: AlertType.DANGER,
    });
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

export function formatSeconds(totalSeconds: number) {
  let minutes = Math.floor(totalSeconds / 60);
  let seconds = totalSeconds % 60;
  return `${minutes}:${seconds < 10 ? '0' : ''}${Math.ceil(seconds)}`;
}

export const SubscriptionExceededAlert = (
  navigation: NavigationProp<any>,
  placeholder?: string,
) => {
  const message = `You exceeded your ${placeholder ?? 'current'} limit, please upgrade your plan.`;
  AlertNotification({
    title: 'Limit quota exceeded!',
    textBody: message,
    variant: AlertVarient.DIALOG,
    type: AlertType.WARNING,
    button: 'Upgrade Plan',
    onPress: () => {
      navigation.navigate('Package');
      Dialog.hide();
    },
  });
};

export const formatLabel = (label: string) => {
  label = label.charAt(0).toUpperCase() + label.slice(1);
  return label.replaceAll('_', '-');
};

export const formatTitle = (title: string) => {
  title = title.charAt(0).toUpperCase() + title.slice(1);
  return title.replaceAll(/-|_/g, ' ');
};

export const ConfirmDeleteAlert = (
  onPressDelete: () => void,
  message = 'Are you sure want to delete?',
) => {
  AlertNotification({
    title: 'Want to delete?',
    textBody: message,
    variant: AlertVarient.DIALOG,
    type: AlertType.DANGER,
    button: 'Yes, Delete!',
    onPress: () => {
      onPressDelete();
      Dialog.hide();
    },
  });
};

export const wordLength = (text: string, length = 60) => {
  const textPart = text.split(' ');
  const updateText = textPart.reduce((sum, current) => {
    return sum.length + current.length < length ? sum + ' ' + current : sum;
  }, '');
  return text.length > updateText.length ? updateText + '...' : updateText;
};

export const getSubscriptionAlertMessage = (type: string, isActiveStatus = false) => {
  let buttonText = 'Get Started';
  let alertTitle = '';
  let alertMessage = '';
  let alertType = AlertType.WARNING;
  let alertButton = '';
  let buttonAction = '';

  const dateObj = new Date(new Date().toISOString());
  const nextMonthDate = `${dateObj.getFullYear()}-${dateObj.getMonth() + 2}-${dateObj.getDate()}`;

  switch (type) {
    case 'subscribe':
      alertTitle = 'Do you want to subscribe this plan?';
      alertMessage = 'The subscription will create and after payment complete it will be active.';
      buttonAction = 'subscribe';
      alertButton = 'Yes, Subscribe';
      alertType = AlertType.WARNING;
      buttonText = 'Subscribe plan';
      break;
    case 'upgrade':
      alertTitle = 'Do you want to upgrade to this subscription?';
      alertMessage = `The subscription will upgrade and you will be charged at the end of the billing period - ${nextMonthDate}`;
      buttonAction = isActiveStatus ? 'upgrade' : 'subscribe';
      alertButton = 'Yes, Upgrade';
      alertType = AlertType.WARNING;
      buttonText = 'Upgrade plan';
      break;
    case 'expired':
      alertTitle = 'Do you want to upgrade to this subscription?';
      alertMessage = `The subscription will upgrade and you will be charged at the end of the billing period - ${nextMonthDate}`;
      buttonAction = isActiveStatus ? 'upgrade' : 'subscribe';
      alertButton = 'Yes, Upgrade';
      alertType = AlertType.WARNING;
      buttonText = 'Expired/Upgrade plan';
      break;
    case 'downgrade':
      alertTitle = 'Do you want to downgrade to this plan?';
      alertMessage = `Your current subscription will be cancelled at the end of the billing period. You can use our services until then - ${nextMonthDate}`;
      buttonAction = 'downgrade';
      alertButton = 'Yes, Downgrade';
      alertType = AlertType.WARNING;
      buttonText = 'Downgrade Plan';
      break;
    case 'cancel':
      alertTitle = 'Do you want to cancel this subscription?';
      alertMessage = `The subscription will cancel at the end of the billing period - ${nextMonthDate}`;
      buttonAction = 'cancel';
      alertButton = 'Yes, Cancel';
      alertType = AlertType.DANGER;
      buttonText = 'Cancel Plan';
      break;
    case 'resume':
      alertTitle = 'Do you want to resume this subscription?';
      alertMessage = `The subscription will resume and you will be charged at the end of the billing period - ${nextMonthDate}`;
      buttonAction = 'resume';
      alertButton = 'Yes, Resume';
      alertType = AlertType.WARNING;
      buttonText = 'Resume Plan';
      break;
    default:
      alertTitle = 'Please upgrade your plan';
      alertMessage = 'You are using free plan. please upgrade your plan by choosing premium plan.';
      buttonAction = '';
      alertButton = 'close';
      alertType = AlertType.WARNING;
      buttonText = 'Current Plan';
      break;
  }

  return {
    alertTitle,
    alertMessage,
    buttonAction,
    alertButton,
    alertType,
    buttonText,
  };
};
