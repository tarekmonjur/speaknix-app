import { NavigationProp, RouteProp } from '@react-navigation/native';
import React, { useRef, useState } from 'react';
import { ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { useSelector } from 'react-redux';
import { AlertNotification, AlertType, AlertVarient } from '../components/common';
import GradientView from '../components/common/GradientView';
import Header from '../components/common/Header';
import Loading from '../components/common/Loading';
import PickerSelector from '../components/common/PickerSelector';
import { PlusIcon } from '../components/icons';
import AudioPlayer from '../components/widgets/AudioPlayer';
import Button from '../components/widgets/Button';
import TextArea from '../components/widgets/TextArea';
import UploadArea from '../components/widgets/UploadArea';
import {
	contextLoadingSelector,
	modelsSelector,
	useGenerateSpeechFromSpeechMutation,
	useGenerateSpeechFromTextMutation,
	useGetSubscriptionDetailsQuery,
	voicesDefaultSelector,
	voicesSelector,
} from '../store';
import {
	IQueryResponse,
	ISelectedOption,
	IUnSafeObject,
	LINK_COLOR,
	MainTabParamList,
	RootStackParamList,
	SECONDARY_BG_COLOR,
	SECONDARY_DARK_BG_COLOR,
} from '../types';
import { SubscriptionExceededAlert, removeFileFromCacheFolder } from '../utils';

type SpeechSynthesisRouteProps = RouteProp<MainTabParamList, 'SpeechSynthesis'>;
type SpeechSynthesisNavigationProp = NavigationProp<RootStackParamList, 'GenerateVoice'>;

interface SpeechSynthesisScreenProp {
  route: SpeechSynthesisRouteProps;
  navigation: SpeechSynthesisNavigationProp;
}

const SpeechSynthesisScreen: React.FC<SpeechSynthesisScreenProp> = ({
  navigation,
}): React.JSX.Element => {
  const { data: subscription, isLoading, refetch } = useGetSubscriptionDetailsQuery();
  const [generateTextToSpeech, generateTextResult] = useGenerateSpeechFromTextMutation();
  const [generateSpeechToSpeech, generateSpeechResult] = useGenerateSpeechFromSpeechMutation();
  const voices = useSelector(voicesSelector);
  const defaultVoices = useSelector(voicesDefaultSelector);
  const models = useSelector(modelsSelector);
  const loading = useSelector(contextLoadingSelector);

  const voiceText = useRef<any>({ current: null });
  const voiceFile = useRef<any>({ current: null });
  const [selectedVoice, setSelectedVoice] = useState({} as ISelectedOption);
  const [selectedModel, setSelectedModel] = useState({} as ISelectedOption);
  const [isTextToSpeech, setTextToSpeech] = useState<Boolean>(true);

  const handleValidation = () => {
    if (!selectedModel.id || selectedModel.value === '') {
      const message = 'Please choose model';
      return { valid: false, message };
    }
    if (!selectedVoice.id || selectedVoice.value === '') {
      const message = 'Please choose voice';
      return { valid: false, message };
    }
    if (isTextToSpeech) {
      const textContent = voiceText?.current?.value;
      if (!textContent || textContent === '') {
        const message = 'Please enter your text';
        voiceText?.current && voiceText?.current?.focus();
        return { valid: false, message };
      }
    } else {
      const speechFile = voiceFile?.current;
      if (!speechFile || Object.keys(speechFile).length <= 0 || !speechFile?.name) {
        const message = 'Please browse your audio record';
        voiceText?.current && voiceText?.current?.focus();
        return { valid: false, message };
      }
    }

    return { valid: true, message: '' };
  };

  const handleGenerate = async () => {
    if (subscription?.remaining_characters <= 0) {
      SubscriptionExceededAlert(navigation);
      return;
    }

    const { valid, message } = handleValidation();
    if (!valid) {
      AlertNotification({
        title: 'Required Validation!',
        textBody: message,
        variant: AlertVarient.DIALOG,
        type: AlertType.DANGER,
        button: 'close',
      });
      return;
    }

    let result: IQueryResponse;
    let previousFile;

    if (isTextToSpeech) {
      previousFile = generateTextResult?.data?.filePath;
      result = (await generateTextToSpeech({
        voiceId: selectedVoice.id,
        body: { text: voiceText?.current?.value, voice_model_id: selectedModel.id },
      })) as IQueryResponse;
    } else {
      previousFile = generateSpeechResult?.data?.filePath;
      result = (await generateSpeechToSpeech({
        voiceId: selectedVoice.id,
        body: { voice_model_id: selectedModel.id, file: voiceFile.current },
      })) as IQueryResponse;
    }

    if (result?.data && result?.data?.filePath && result?.data?.fileName) {
      refetch();
      if (voiceText?.current) {
        voiceText.current.value = '';
      }
      if (voiceFile?.current) {
        voiceText.current = null;
      }
      setSelectedVoice({} as ISelectedOption);
      setSelectedModel({} as ISelectedOption);
      if (previousFile) {
        await removeFileFromCacheFolder(previousFile);
      }
    }
  };

  const isBtnLoading = () => {
    if (isTextToSpeech) {
      return generateTextResult.isLoading;
    }
    return generateSpeechResult?.isLoading;
  };

  const getGeneratedResult = () => {
    if (isTextToSpeech) {
      return generateTextResult?.data;
    }
    return generateSpeechResult?.data;
  };

  return (
    <GradientView>
      <Header title="Speech Synthesis" />
      {isLoading && <Loading />}

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.synthensisSwitchersWrapper}>
          <View style={{ width: '48%', marginRight: 5 }}>
            <Button
              title="Text to Speech"
              customStyles={[
                styles.customActiveButtonStyle,
                !isTextToSpeech && styles.disactiveButtonStyle,
              ]}
              onPress={() => setTextToSpeech(true)}
            />
          </View>

          <View style={{ width: '48%', marginLeft: 5 }}>
            <Button
              title="Speech to speech"
              customStyles={[
                styles.customActiveButtonStyle,
                isTextToSpeech && styles.disactiveButtonStyle,
              ]}
              onPress={() => setTextToSpeech(false)}
            />
          </View>
        </View>

        <PickerSelector
          key={'model_speech'}
          variant="model"
          loading={Boolean(loading.models ?? false)}
          pickerOptions={models as IUnSafeObject[]}
          selectedOption={selectedModel}
          setSelectedOption={(option: ISelectedOption) => {
            setSelectedModel(option);
          }}
        />

        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <View style={{ width: '85%' }}>
            <PickerSelector
              key={'voice_speech'}
              variant="voice"
              loading={Boolean(loading.voices || loading.defaultVoices || false)}
              pickerOptions={voices as IUnSafeObject[]}
              pickerDefaultOptions={defaultVoices as IUnSafeObject[]}
              selectedOption={selectedVoice}
              setSelectedOption={(option: ISelectedOption) => {
                setSelectedVoice(option);
              }}
            />
          </View>

          <TouchableOpacity
            onPress={() => navigation.navigate('GenerateVoice')}
            style={styles.plusBlock}>
            <PlusIcon width={22} height={22} />
          </TouchableOpacity>
        </View>

        <View style={{ marginBottom: 20 }}>
          {!isTextToSpeech ? (
            <UploadArea variant="audio" onUpload={file => (voiceFile.current = file)} />
          ) : (
            <TextArea
              textRef={voiceText}
              onChange={(value, _isPaste) => {
                voiceText.current.value = value;
              }}
              maxLength={subscription?.remaining_characters}
              remainingLength={subscription?.remaining_characters ?? 0}
            />
          )}
        </View>

        <Button
          title="Generate"
          loading={isBtnLoading()}
          disabled={isBtnLoading()}
          onPress={handleGenerate}
        />

        {(generateTextResult.isSuccess || generateSpeechResult.isSuccess) && (
          <AudioPlayer
            title={getGeneratedResult()?.fileName}
            filePath={getGeneratedResult()?.filePath}
            options={{ bar: true, timer: true }}
          />
        )}
        <AudioPlayer
            title={'voice-171612446249194yG_Pp9DA-12Yo CGmlSDE.mpeg'}
            fileName='voice-1716124462491-94yGPp9DA12YoCGmlSDE.mpeg'
						options={{ bar: true, timer: true }}
          />
      </ScrollView>
    </GradientView>
  );
};

const styles = StyleSheet.create({
  synthensisSwitchersWrapper: {
    flexDirection: 'row',
    marginTop: 10,
    marginBottom: 20,
  },
  customActiveButtonStyle: {
    justifyContent: 'center',
  },
  disactiveButtonStyle: {
    backgroundColor: SECONDARY_DARK_BG_COLOR,
    justifyContent: 'center',
    borderColor: SECONDARY_BG_COLOR,
    borderWidth: 1,
  },
  plusBlock: {
    borderColor: LINK_COLOR,
    borderWidth: 1,
    height: 45,
    width: 45,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default SpeechSynthesisScreen;
