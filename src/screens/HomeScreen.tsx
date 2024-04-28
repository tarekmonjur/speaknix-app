import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSelector } from 'react-redux';
import { AlertNotification, AlertType, AlertVarient } from '../components/common';
import GradientView from '../components/common/GradientView';
import Header from '../components/common/Header';
import Loading from '../components/common/Loading';
import PickerSelector from '../components/common/PickerSelector';
import SoundPlayer, { IPlayer } from '../components/widgets/SoundPlayer/SoundPlayer';
import TextArea from '../components/widgets/TextArea';
import {
  fetchMOdels,
  fetchVoices,
  modelsSelector,
  removeFileFromCacheFolder,
  voicesSelector,
} from '../store';
import { useAppDispatch } from '../store/hooks';
import { useGenerateSpeechFromTextMutation } from '../store/slices/speech.slice';
import { IApiResponse, ISelectedOption, IUnSafeObject } from '../types';

const HomeScreen = (): React.JSX.Element => {
  const voiceText = useRef(null);
  const dispatch = useAppDispatch();
  const voices = useSelector(voicesSelector);
  const models = useSelector(modelsSelector);
  const [selectedVoice, setSelectedVoice] = useState({} as ISelectedOption);
  const [selectedModel, setSelectedModel] = useState({} as ISelectedOption);
  const [generateSpeech, speechResult] = useGenerateSpeechFromTextMutation();
  const [player, setPlayer] = useState<IPlayer | null>();
  const [playing, setPlaying] = useState<boolean>(false);
  const [playLoading, setPlayLoading] = useState<boolean>(false);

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
        initPlayer();
      },
    });
  }

  const initPlayer = (filePath: string = '') => {
    const playSound = SoundPlayer({
      filePath,
      // filePath: '/data/user/0/com.speaknix.speaknix/cache/fRnpMsBUfVfehSEbWT26_ftn0pjj1.mpeg',
      // filePath: '/storage/emulated/0/Download/speaknix/fRnpMsBUfVfehSEbWT26_ftn0pjj1.mpeg',
      onPlaying: setPlaying,
      onLoading: setPlayLoading,
    });
    setPlayer(playSound);
    return playSound;
  };

  const handleValidation = () => {
    if (!selectedVoice.id || selectedVoice.value === '') {
      const message = 'Please chooice voice';
      return { valid: false, message };
    }
    if (!selectedModel.id || selectedModel.value === '') {
      const message = 'Please chooice model';
      return { valid: false, message };
    }
    const textContent = voiceText?.current?.value;
    if (!textContent || textContent === '') {
      const message = 'Please enter your text';
      return { valid: false, message };
    }
    return { valid: true, message: '' };
  };

  const handleGenerate = async () => {
    setPlayLoading(true);
    const { valid, message } = handleValidation();
    if (!valid) {
      AlertNotification({
        title: 'Required Validation!',
        textBody: message,
        variant: AlertVarient.DIALOG,
        type: AlertType.DANGER,
        button: 'close',
        onPress: () => {},
        onShow: () => {
          setPlayLoading(false);
        },
      });
      return false;
    }

    const textContent = voiceText?.current?.value;
    const previousFile = speechResult?.data?.filePath;
    const result = await generateSpeech({
      voiceId: selectedVoice.id,
      body: { text: textContent, voice_model_id: selectedModel.id },
    });
    // console.log('voice result', result);
    if (result?.data && result?.data?.filePath) {
      AlertNotification({
        title: 'Generated Success!',
        textBody: 'Speech successfully generated. Press download button to save it.',
        variant: AlertVarient.TOAST,
        type: AlertType.SUCCESS,
      });
      const playSound = initPlayer(result?.data?.filePath);
      if (voiceText?.current) {
        voiceText.current.value = '';
      }
      setSelectedVoice({} as ISelectedOption);
      setSelectedModel({} as ISelectedOption);
      playSound.play();
      if (previousFile) {
        await removeFileFromCacheFolder(previousFile);
      }
    }
  };

  const resetPlayer = () => {
    if (player && player.player) {
      initPlayer();
    }
  };

  useEffect(() => {
    console.log('home use effect.....');
    if (!voices) {
      dispatch(fetchVoices(false));
    }
    if (!models) {
      dispatch(fetchMOdels());
    }
    // initPlayer('/storage/emulated/0/Download/speaknix/fRnpMsBUfVfehSEbWT26_ftn0pjj1.mpeg');
    initPlayer('/data/user/0/com.speaknix.speaknix/cache/UB9KPV3n0xtwU6m4EFcf_2qqk21hb.mpeg');
  }, [voices, models, dispatch]);

  return (
    <GradientView>
      {speechResult && speechResult?.isLoading && <Loading />}
      <Header title="Genarate Voice AI" />

      <PickerSelector
        variant="voice"
        pickerOptions={voices as IUnSafeObject[]}
        selectedOption={selectedVoice}
        setSelectedOption={(option: ISelectedOption) => {
          setSelectedVoice(option);
          resetPlayer();
        }}
      />

      <PickerSelector
        variant="model"
        pickerOptions={models as IUnSafeObject[]}
        selectedOption={selectedModel}
        setSelectedOption={(option: ISelectedOption) => {
          setSelectedModel(option);
          resetPlayer();
        }}
      />

      <TextArea
        textRef={voiceText}
        onChange={(value, isPaste) => {
          if (isPaste) {
            voiceText.current = {
              value,
            };
          }
          resetPlayer();
        }}
        maxLength={300}
        maxWords={50}
      />

      <View style={styles.playerController}>
        <View style={[styles.iconWrapper, styles.helperIcon]}>
          {player && player?.renderLoopButton()}
        </View>

        <View style={styles.iconWrapper}>
          {player && player?.renderPlayButton(playing, playLoading, handleGenerate)}
        </View>

        <View style={[styles.iconWrapper, styles.helperIcon]}>
          {player && player?.renderDownloadButton(speechResult?.data?.filePath)}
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
