import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import RBSheet from 'react-native-raw-bottom-sheet';
import { useSelector } from 'react-redux';
import { DownloadIcon, MusicPlayIcon, MusicRecapIcon } from '../../src/components/icons';
import { AlertNotification, AlertType, AlertVarient } from '../components/common';
import GradientView from '../components/common/GradientView';
import Header from '../components/common/Header';
import Loading from '../components/common/Loading';
import PickerSelector from '../components/common/PickerSelector';
import TextArea from '../components/widgets/TextArea';
import { fetchMOdels, fetchVoices, modelsSelector, voicesSelector } from '../store';
import { useAppDispatch } from '../store/hooks';
import { useGenerateSpeechFromTextMutation } from '../store/slices/speech.slice';
import { IApiResponse, ISelectedOption, IUnSafeObject } from '../types';

const HomeScreen = (): React.JSX.Element => {
  const voiceText = useRef(null);
  const dispatch = useAppDispatch();
  const voices = useSelector(voicesSelector);
  const models = useSelector(modelsSelector);
  const voicesBottomSheetRef = useRef<RBSheet>(null);
  const languagesBottomSheetRef = useRef<RBSheet>(null);
  const [selectedVoice, setSelectedVoice] = useState({} as ISelectedOption);
  const [selectedModel, setSelectedModel] = useState({} as ISelectedOption);
  const [generateSpeech, speechResult] = useGenerateSpeechFromTextMutation();

  // console.log('VOICES:', voices);
  // console.log('MODELS:', models);
  // console.log('SELECTED VOICE:', selectedVoice);
  // console.log('SELECTED LANG: ', selectedLang);
  console.log({ speechResult });

  if (speechResult && speechResult.isError) {
    const { message, error } = speechResult.error as IApiResponse;
    AlertNotification({
      title: message,
      textBody: error,
      variant: AlertVarient.DIALOG,
      type: AlertType.DANGER,
      button: 'close',
      onPress: () => {
        speechResult.reset();
      },
    });
  }

  const handleGenerate = async () => {
    const textContent = voiceText?.current?.value;
    console.log('voice text:', textContent);
    const result = generateSpeech({
      voiceId: selectedVoice.id,
      body: { text: textContent },
    }).unwrap();
    console.log('voice result', result);
  };

  useEffect(() => {
    console.log('use effect.....');
    if (!voices) {
      dispatch(fetchVoices(false));
    }
    if (!models) {
      dispatch(fetchMOdels());
    }
  }, [voices, models, dispatch]);

  return (
    <GradientView>
      {speechResult && speechResult?.isLoading && <Loading />}
      <Header title="Genarate Voice AI" />

      <PickerSelector
        pickerRef={voicesBottomSheetRef}
        variant="voice"
        pickerOptions={voices as IUnSafeObject[]}
        selectedOption={selectedVoice}
        setSelectedOption={setSelectedVoice}
      />

      <PickerSelector
        pickerRef={languagesBottomSheetRef}
        variant="model"
        pickerOptions={models as IUnSafeObject[]}
        selectedOption={selectedModel}
        setSelectedOption={setSelectedModel}
      />

      <TextArea textRef={voiceText} />

      <View style={styles.playerController}>
        <View style={[styles.iconWrapper, styles.helperIcon]}>
          <MusicRecapIcon />
        </View>

        <View style={styles.iconWrapper}>
          <TouchableOpacity onPress={handleGenerate}>
            <MusicPlayIcon />
          </TouchableOpacity>
        </View>

        <View style={[styles.iconWrapper, styles.helperIcon]}>
          <DownloadIcon />
        </View>
      </View>
    </GradientView>
  );
};

const styles = StyleSheet.create({
  title: {
    color: 'white',
    textAlign: 'center',
    fontSize: 25,
    fontWeight: 'bold',
    marginTop: 30,
    marginBottom: 15,
  },

  // PLAYER..
  playerController: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  iconWrapper: {
    marginHorizontal: 10,
  },
  helperIcon: {
    marginTop: 15,
  },
});

export default HomeScreen;
