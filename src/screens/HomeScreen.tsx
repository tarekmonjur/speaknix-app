import { NavigationProp } from '@react-navigation/native';
import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSelector } from 'react-redux';
import { AlertNotification, AlertType, AlertVarient } from '../components/common';
import GradientView from '../components/common/GradientView';
import Header from '../components/common/Header';
import Loading from '../components/common/Loading';
import PickerSelector from '../components/common/PickerSelector';
import InitSoundPlayer, { IPlayer, ProgressBar } from '../components/widgets/SoundPlayer';
import TextArea from '../components/widgets/TextArea';
import {
  contextLoadingSelector,
  modelsSelector,
  useGetSubscriptionDetailsQuery,
  voicesDefaultSelector,
  voicesSelector,
} from '../store';
import { fetchDefaultVoices, fetchModels, fetchVoices } from '../store/actions';
import { useAppDispatch } from '../store/hooks';
import { useGenerateSpeechFromTextMutation } from '../store/slices/speech.slice';
import { IApiResponse, ISelectedOption, IUnSafeObject, RootStackParamList } from '../types';
import { SubscriptionExceededAlert, removeFileFromCacheFolder } from '../utils';

type HomeNavigationProp = NavigationProp<RootStackParamList, 'Package'>;
interface HomeScreenProp {
  navigation: HomeNavigationProp;
}

const HomeScreen = ({ navigation }: HomeScreenProp): React.JSX.Element => {
  const { data: subscription, isLoading } = useGetSubscriptionDetailsQuery();
  const dispatch = useAppDispatch();
  const voices = useSelector(voicesSelector);
  const defaultVoices = useSelector(voicesDefaultSelector);
  const models = useSelector(modelsSelector);
  const loading = useSelector(contextLoadingSelector);
  const voiceText = useRef(null);

  const [selectedVoice, setSelectedVoice] = useState({} as ISelectedOption);
  const [selectedModel, setSelectedModel] = useState({} as ISelectedOption);
  const [generateSpeech, speechResult] = useGenerateSpeechFromTextMutation();
  const [player, setPlayer] = useState<IPlayer | null>();
  const [playing, setPlaying] = useState<boolean>(false);
  const [playLoading, setPlayLoading] = useState<boolean>(false);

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
        setPlayLoading(false);
      },
      onHide: () => {
        speechResult.reset();
        initPlayer();
        setPlayLoading(false);
      },
    });
  }

  const initPlayer = async (fileName: string = '') => {
    return await InitSoundPlayer({ setPlayer, setPlaying, setPlayLoading, fileName });
  };

  const handleValidation = () => {
    if (!selectedVoice.id || selectedVoice.value === '') {
      const message = 'Please choose voice';
      return { valid: false, message };
    }
    if (!selectedModel.id || selectedModel.value === '') {
      const message = 'Please choose model';
      return { valid: false, message };
    }
    const textContent = voiceText?.current?.value;
    if (!textContent || textContent === '') {
      const message = 'Please enter your text';
      voiceText?.current && voiceText?.current?.focus();
      return { valid: false, message };
    }
    return { valid: true, message: '' };
  };

  const handleGenerate = async () => {
    if (subscription?.remaining_characters <= 0) {
      SubscriptionExceededAlert(navigation);
      return;
    }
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

    if (result?.data && result?.data?.filePath && result?.data?.fileName) {
      const playSound = await initPlayer(result?.data?.fileName);
      playSound.play();
      if (voiceText?.current) {
        voiceText.current.value = '';
      }
      setSelectedVoice({} as ISelectedOption);
      setSelectedModel({} as ISelectedOption);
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
    if (!voices && !loading.voices) {
      dispatch(fetchVoices({}));
    }
    if (!defaultVoices && !loading.defaultVoices) {
      dispatch(fetchDefaultVoices());
    }
    if (!models && !loading.models) {
      dispatch(fetchModels());
    }
    initPlayer();
  }, [voices, models, defaultVoices, dispatch]);

  return (
    <GradientView dismissKeyboard={true}>
      <Header title="Genarate Voice AI" />
      {((speechResult && speechResult?.isLoading) || isLoading) && <Loading />}

      <PickerSelector
        key={'voice_home'}
        variant="voice"
        loading={Boolean(loading.voices || loading.defaultVoices || false)}
        pickerOptions={voices as IUnSafeObject[]}
        pickerDefaultOptions={defaultVoices as IUnSafeObject[]}
        selectedOption={selectedVoice}
        setSelectedOption={(option: ISelectedOption) => {
          setSelectedVoice(option);
          resetPlayer();
        }}
      />

      <PickerSelector
        key={'model_home'}
        variant="model"
        loading={Boolean(loading.models ?? false)}
        pickerOptions={models as IUnSafeObject[]}
        selectedOption={selectedModel}
        setSelectedOption={(option: ISelectedOption) => {
          setSelectedModel(option);
          resetPlayer();
        }}
      />

      <TextArea
        textRef={voiceText}
        onChange={(value, _isPaste) => {
          voiceText.current.value = value;
          resetPlayer();
        }}
        maxLength={
          subscription?.remaining_characters > 300 ? 300 : subscription?.remaining_characters
        }
        remainingLength={subscription?.remaining_characters ?? 0}
      />

      <View style={{ margin: 20, marginTop: 45 }}>
        {player && player?.player && (
          <ProgressBar
            player={player?.player}
            playing={playing}
            styles={{ bar: { marginBottom: 10 }, timer: { color: 'white', textAlign: 'right' } }}
          />
        )}
      </View>

      <View style={styles.playerController}>
        <View style={[styles.iconWrapper, styles.helperIcon]}>
          {player && player?.renderLoopButton()}
        </View>

        <View style={styles.iconWrapper}>
          {player && player?.renderPlayButton({ playing, playLoading, onPress: handleGenerate })}
        </View>

        <View style={[styles.iconWrapper, styles.helperIcon]}>
          {player &&
            player?.renderDownloadButton({
              downloadFilePath: speechResult?.data?.filePath as string,
            })}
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
