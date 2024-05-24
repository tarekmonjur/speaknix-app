import { NavigationProp } from '@react-navigation/native';
import React from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import RNFetchBlob from 'rn-fetch-blob';
import { useDeleteVoiceMutation, useGetVoiceAudioMutation, useGetVoiceMutation } from '../../store';
import {
  IApiResponse,
  IQueryResponse,
  LINK_COLOR,
  PRIMARY_TAG_COLOR,
  SECONDARY_TAG_COLOR,
  THIRD_TAG_COLOR,
} from '../../types';
import { ConfirmDeleteAlert, SOUND_TEMP_LOCATION, formatLabel } from '../../utils';
import { CopyIcon, ExpandIcon, VoiceCircleIcon } from '../icons';
import { AlertNotification, AlertType, AlertVarient } from './AlertNotification';

interface VoiceCardProp {
  title: string;
  item: any;
  navigation: NavigationProp<any>;
  age?: string;
  accent?: string;
  gender?: string;
  voiceId?: string | number;
  onDeleted?: () => void;
}

const VoiceCard = ({
  title,
  item,
  navigation,
  age,
  accent,
  gender,
  voiceId,
  onDeleted,
}: VoiceCardProp): React.ReactElement => {
  const [getVoice, getVoiceResult] = useGetVoiceMutation();
  const [getVoiceAudio, getVoiceAudioResult] = useGetVoiceAudioMutation();
  const [deleteVoice, deleteVoiceResult] = useDeleteVoiceMutation();

  const copyToClipboard = (id: any) => {
    AlertNotification({
      title: `ID: ${id}`,
      textBody: 'Voice ID Copied',
      variant: AlertVarient.TOAST,
      type: AlertType.SUCCESS,
    });
  };

  const handleUseVoice = (item: any) => {
    navigation.navigate('SpeechSynthesis', { ...item, action: 'use' });
  };

  const handleEditVoice = async () => {
    const result = (await getVoice(item?.voice_id)) as IApiResponse<any>;
    if (result?.data?.data) {
      let preview_url = result.data?.data?.preview_url;
      if (!preview_url) {
        const sampleFileName = result.data?.data?.samples[0]?.file_name;
        const filePath = `${SOUND_TEMP_LOCATION}/${sampleFileName}`;
        const isFileExists = await RNFetchBlob.fs.exists(filePath);
        if (isFileExists) {
          preview_url = filePath;
        } else {
          const audio = (await getVoiceAudio({ voiceId: item?.voice_id })) as IQueryResponse<any>;
          if (audio?.data?.filePath) {
            preview_url = audio?.data?.filePath;
          }
        }
      }
      navigation.navigate('GenerateVoice', {
        ...result.data?.data,
        preview_url: preview_url,
        action: 'edit',
      });
    }
  };

  const handleDeleteVoice = async () => {
    ConfirmDeleteAlert(async () => {
      await deleteVoice(item?.voice_id);
      onDeleted && onDeleted();
    });
  };

  return (
    <View style={[styles.genVoiceView, styles.labVoiceView]}>
      <View style={[styles.genVoiceMainIcon, styles.voiceHistory]}>
        <View style={{flex: 1, flexDirection: 'row', gap: 15}}>
          <VoiceCircleIcon />
          <Text
            style={[
              styles.textWhite,
              styles.genVoiceTitleMainText,
              { marginLeft: -10, fontSize: 16},
            ]}>
            {formatLabel(title)}
          </Text>
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 15 }}>
          {/* <Text style={[styles.textWhite, {fontSize: 16}]}>ID</Text> */}

          <TouchableOpacity onPress={() => copyToClipboard(voiceId)}>
            <CopyIcon />
          </TouchableOpacity>
          <TouchableOpacity>
            <ExpandIcon />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.labVoiceActionWrapper}>
        <Text style={[styles.tagsText, { color: PRIMARY_TAG_COLOR }]}>
          {formatLabel(age ?? '')}
        </Text>
        <Text style={[styles.tagsText, { color: SECONDARY_TAG_COLOR }]}>
          {formatLabel(accent ?? '')}
        </Text>
        <Text style={[styles.tagsText, { color: THIRD_TAG_COLOR }]}>
          {formatLabel(gender ?? '')}
        </Text>
      </View>

      <View style={[styles.labVoiceActionWrapper, { marginTop: 10 }]}>
        <TouchableOpacity style={styles.labVoiceActionBtns} onPress={handleUseVoice}>
          <Text>Use</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.labVoiceActionBtns, { width: 60, backgroundColor: '#01D796' }]}
          disabled={getVoiceResult?.isLoading || getVoiceAudioResult?.isLoading}
          onPress={handleEditVoice}>
          {getVoiceResult?.isLoading || getVoiceAudioResult?.isLoading ? (
            <ActivityIndicator size={24} />
          ) : (
            <Text style={styles.textWhite}>Edit</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.labVoiceActionBtns, { width: 60, backgroundColor: '#E40000' }]}
          onPress={handleDeleteVoice}>
          {deleteVoiceResult?.isLoading ? (
            <ActivityIndicator size={24} />
          ) : (
            <Text style={styles.textWhite}>Delete</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  textWhite: {
    color: 'white',
  },
  genVoiceView: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
    marginBottom: 8,
    backgroundColor: LINK_COLOR,
    padding: 10,
    borderRadius: 10,
  },
  genVoiceMainIcon: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  genVoiceTitleWrapper: {
    marginLeft: 20,
  },
  genVoiceIconContainer: {
    flexDirection: 'row',
    gap: 15,
    alignItems: 'center',
    marginRight: 10,
  },
  genVoiceTitleMainText: {
    fontSize: 16,
  },
  genVoiceDateText: {
    fontSize: 12,
    color: '#DDDDDD',
    marginTop: 3,
  },

  labVoiceView: {
    flexDirection: 'column',
  },
  voiceHistory: {
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  tagsText: {
    fontSize: 12,
  },
  labVoiceActionWrapper: {
    flexDirection: 'row',
    gap: 5,
    marginLeft: 30,
  },
  labVoiceActionBtns: {
    backgroundColor: 'white',
    width: 100,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 5,
  },
});

export default VoiceCard;
