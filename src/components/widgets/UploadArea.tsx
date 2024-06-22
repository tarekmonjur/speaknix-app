import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import DocumentPicker from 'react-native-document-picker';
import { SECONDARY_BG_COLOR } from '../../types';
import { AlertNotification, AlertType, AlertVarient } from '../common';
import { FileUploadIcon, MusicIcon } from '../icons';

interface UploadAreaProp {
  variant?: string;
  file?: Record<string, any>;
  onUpload?: (file: Record<string, any>) => void;
}

const UploadArea = ({ variant, file, onUpload }: UploadAreaProp): React.JSX.Element => {
  const [fileInfo, setFileInfo] = useState(file);
  const handleFile = async () => {
    try {
      const allowType =
        variant?.toUpperCase() === 'AUDIO'
          ? [DocumentPicker.types.audio]
          : [
              DocumentPicker.types.pdf,
              DocumentPicker.types.plainText,
              DocumentPicker.types.docx,
              DocumentPicker.types.doc,
            ];
      const browseFile = await DocumentPicker.pickSingle({
        type: allowType,
      });
      setFileInfo(browseFile);
      onUpload && onUpload(browseFile);
    } catch (error) {
      if (DocumentPicker.isCancel(error)) {
        console.log('User cancelled the picker, exit any dialogs or menus and move on');
      } else {
        AlertNotification({
          title: 'Something Wrong!',
          textBody: error?.message ?? 'Failed file select. Please try again.',
          variant: AlertVarient.DIALOG,
          type: AlertType.DANGER,
          button: 'close',
        });
      }
    }
  };

  switch (variant?.toUpperCase()) {
    case 'AUDIO':
      return (
        <TouchableOpacity style={styles.mainView} onPress={handleFile}>
          <MusicIcon color={fileInfo?.name ? SECONDARY_BG_COLOR : '#939393'} />
          <Text style={[styles.uploadMainText]}>
            {fileInfo?.name ? fileInfo?.name : 'Upload audio file, up to 30 MB'}
          </Text>
          <Text style={styles.uploadMainText}>
            {fileInfo?.size ? `Size: ${Math.ceil(fileInfo?.size / 1024)} kb` : 'mp3/mpeg file'}
          </Text>

          {/* <TouchableOpacity>
            <Text style={styles.recordAudioText}>Record audio</Text>
          </TouchableOpacity> */}
        </TouchableOpacity>
      );

    default:
      return (
        <TouchableOpacity style={styles.mainView} onPress={handleFile}>
          <FileUploadIcon />
          <Text style={[styles.uploadMainText, styles.textWhite]}>
            {fileInfo?.name ? fileInfo?.name : 'Drag and drop or click to upload a file'}
          </Text>
          <Text style={styles.uploadMainText}>
            {fileInfo?.size ? `Size: ${Math.ceil(fileInfo?.size / 1024)} kb` : 'pdf/txt/doc file'}
          </Text>
        </TouchableOpacity>
      );
  }
};

const styles = StyleSheet.create({
  mainView: {
    flex: 1,
    height: 170,
    width: '100%',
    borderColor: SECONDARY_BG_COLOR,
    borderWidth: 1,
    borderRadius: 10,
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 10,
  },
  uploadMainText: {
    color: '#939393',
    marginTop: 10,
  },
  recordAudioText: {
    color: SECONDARY_BG_COLOR,
    marginTop: 10,
  },
  textWhite: {
    color: '#fff',
  },
});

export default UploadArea;
