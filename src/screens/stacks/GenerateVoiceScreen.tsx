import { StackScreenProps } from '@react-navigation/stack';
import React, { useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import RBSheet from 'react-native-raw-bottom-sheet';
import { useSelector } from 'react-redux';
import { AlertNotification, AlertType, AlertVarient } from '../../components/common';
import GradientView from '../../components/common/GradientView';
import Header from '../../components/common/Header';
import Loading from '../../components/common/Loading';
import SelectorDropdown from '../../components/common/SelectorDropdown';
import AddVoicePopup from '../../components/stacks/AddVoicePopup';
import AudioPlayer from '../../components/widgets/AudioPlayer';
import Button from '../../components/widgets/Button';
import SliderRange from '../../components/widgets/SliderRange';
import TextArea from '../../components/widgets/TextArea';
import {
  labelsSelector,
  useCreateVoiceMutation,
  useEditVoiceMutation,
  useGenerateVoiceMutation,
  useGetSubscriptionDetailsQuery,
  voiceParametersSelector,
} from '../../store';
import { fetchVoices } from '../../store/actions';
import { useAppDispatch } from '../../store/hooks';
import {
  IQueryResponse,
  ISelectedOption,
  IUnSafeObject,
  MainTabParamList,
  RootStackParamList,
} from '../../types';
import { SubscriptionExceededAlert, removeFileFromCacheFolder } from '../../utils';

type VoiceStackList = Partial<
  Pick<RootStackParamList, 'GenerateVoice'> & Pick<MainTabParamList, 'VoiceLab'>
>;

interface GenerateVoiceScreenProp extends StackScreenProps<VoiceStackList, 'GenerateVoice'> {}

const GenerateVoiceScreen: React.FC<GenerateVoiceScreenProp> = ({
  navigation,
  route,
}): React.JSX.Element => {
  const dispatch = useAppDispatch();
  const params = route.params ?? ({} as IUnSafeObject<any>);

  const genderSheetRef = useRef<RBSheet>(null);
  const ageSheetRef = useRef<RBSheet>(null);
  const accentSheetRef = useRef<RBSheet>(null);
  const createVoicePopupRef = useRef<RBSheet>(null);

  const labels = useSelector(labelsSelector);
  const voiceParameters = useSelector(voiceParametersSelector);
  const { data: subscription, isLoading, refetch } = useGetSubscriptionDetailsQuery();

  const [selectedGender, setGenderSelect] = useState({} as ISelectedOption);
  const [selectedAge, setAgeSelect] = useState({} as ISelectedOption);
  const [selectedAccent, setAccentSelect] = useState({} as ISelectedOption);
  const voiceText = useRef<any>(null);
  const accentStrength = useRef<number>(0);
  const [generateVoice, generateVoiceResult] = useGenerateVoiceMutation();

  const voiceTitle = useRef<any>('');
  const voiceDescription = useRef<any>('');
  const [voiceFile, setVoiceFile] = useState({});
  const [createVoice, createVoiceResult] = useCreateVoiceMutation();
  const [editVoice, editVoiceResult] = useEditVoiceMutation();

  const getLabel = (category: string) => {
    const label = (labels ?? [])?.find(item => item.label === category);
    return (label?.values ?? []) as any[];
  };

  const handleSliderValueChange = (value: number): void => {
    let accentValue: number = +parseFloat(String(value)).toFixed(2);
    const minValue = voiceParameters?.minimum_accent_strength as number;
    if (accentValue < minValue) {
      accentValue = minValue;
    }
    accentStrength.current = accentValue;
  };

  const handleVoiceGenerateValidation = () => {
    if (!selectedGender?.id || selectedGender?.value === '') {
      const message = 'Please choose gender';
      return { valid: false, message };
    }
    if (!selectedAge?.id || selectedAge?.value === '') {
      const message = 'Please choose age';
      return { valid: false, message };
    }
    if (!selectedAccent?.id || selectedAccent?.value === '') {
      const message = 'Please choose accent';
      return { valid: false, message };
    }
    const textContent = voiceText?.current?.value;
    if (!textContent || textContent === '') {
      const message = 'Please enter your text';
      voiceText?.current?.focus();
      return { valid: false, message };
    }
    const minimumCharacters = +(voiceParameters?.minimum_characters ?? 0);
    if (textContent && +textContent?.length < minimumCharacters) {
      const message = 'Text length has to be between 100 and 1000.';
      return { valid: false, message };
    }
    return { valid: true, message: '' };
  };

  const handleVoiceGenerate = async () => {
    try {
      const { valid, message } = handleVoiceGenerateValidation();
      if (!valid) {
        AlertNotification({
          title: 'Required Validation!',
          textBody: message,
          variant: AlertVarient.DIALOG,
          type: AlertType.DANGER,
          button: 'Close',
        });
        return false;
      }

      const textContent = voiceText?.current?.value;
      const previousFile = generateVoiceResult?.data?.filePath;
      const result = await generateVoice({
        body: {
          gender: selectedGender?.id,
          accent: selectedAccent?.id,
          age: selectedAge?.id,
          accent_strength: accentStrength.current,
          text: textContent,
        },
      });
      if (result?.data && result?.data?.filePath && result?.data?.fileName) {
        if (previousFile) {
          await removeFileFromCacheFolder(previousFile);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddVoiceValidation = (payload: IUnSafeObject<any>) => {
    if (!payload?.name || payload?.name === '') {
      const message = 'Enter voice name';
      voiceTitle.current.focus();
      return { valid: false, message };
    }
    if (!payload?.description || payload?.description === '') {
      const message = 'Enter voice description';
      voiceDescription.current.focus();
      return { valid: false, message };
    }
    return { valid: true, message: '' };
  };

  const handleAddVoice = async () => {
    try {
      const payload = {
        name: voiceTitle?.value,
        description: voiceDescription?.value,
        labels: JSON.stringify({
          gender: selectedGender?.id,
          accent: selectedAccent?.id,
          age: selectedAge?.id,
        }),
        files: voiceFile,
      };
      const { valid, message } = handleAddVoiceValidation(payload);

      if (!valid) {
        AlertNotification({
          title: 'Required Validation!',
          textBody: message,
          variant: AlertVarient.TOAST,
          type: AlertType.DANGER,
          button: 'Close',
        });
        return false;
      }
      const result =
        params?.action === 'edit'
          ? ((await editVoice(payload)) as IQueryResponse)
          : ((await createVoice(payload)) as IQueryResponse);
      if (result?.data && result?.data?.success) {
        // don't want to delete for next time edit
        // if (generateVoiceResult?.data?.filePath) {
        //   await removeFileFromCacheFolder(generateVoiceResult?.data?.filePath);
        // }
        await dispatch(fetchVoices({ perPage: new Date().getTime() }));
        await refetch();
        createVoicePopupRef.current?.close();
        const routes = navigation.getState()?.routes || [];
        const backStack = routes[routes.length - 2] || {};
        backStack?.name ? navigation.navigate(backStack?.name) : navigation.goBack();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddVoiceButton = () => {
    if (generateVoiceResult?.data) {
      setVoiceFile({
        name: generateVoiceResult?.data?.fileName,
        type: 'audio/mpeg',
        uri: generateVoiceResult?.data?.filePath,
      });
      createVoicePopupRef.current?.open();
      return;
    }

    if (params?.voice_id && (params?.action === 'edit' || params?.action === 'add')) {
      voiceTitle.value = params?.name;
      voiceDescription.value = params?.description;
      const { age, gender, accent } = (params?.labels ?? {}) as IUnSafeObject<string>;
      setAgeSelect({ id: age, value: age, ...selectedAge });
      setGenderSelect({ id: gender, value: gender, ...selectedGender });
      setAccentSelect({ id: accent, value: accent, ...selectedAccent });
      if (params?.preview_url) {
        setVoiceFile({
          name: params?.preview_url?.split('/').pop(),
          type: 'audio/mpeg',
          uri: params?.preview_url,
        });
      }
      createVoicePopupRef.current?.open();
      return;
    }
  };

  useEffect(() => {
    accentStrength.current = voiceParameters?.minimum_accent_strength as number;
    if (subscription?.voices_remaining <= 0) {
      SubscriptionExceededAlert(navigation);
      const routes = navigation.getState()?.routes || [];
      const backStack = routes[routes.length - 2] || {};
      backStack?.name ? navigation.navigate(backStack?.name) : navigation.goBack();
    }
  });

  useEffect(() => {
    if (params?.voice_id) {
      handleAddVoiceButton();
    }
  }, [params]);

  return (
    <GradientView dismissKeyboard={true}>
      <AddVoicePopup
        buttonLabel={params?.action === 'edit' ? 'Edit Voice' : 'Create Voice'}
        selectedGender={selectedGender}
        selectedAge={selectedAge}
        selectedAccent={selectedAccent}
        voiceTitle={voiceTitle}
        voiceDescription={voiceDescription}
        handleAddVoice={handleAddVoice}
        createVoicePopupRef={createVoicePopupRef}
        loading={createVoiceResult?.isLoading || editVoiceResult?.isLoading}
        disabled={createVoiceResult?.isLoading || editVoiceResult?.isLoading}
        onClose={() => {
          voiceTitle.value = '';
          voiceDescription.value = '';
        }}
      />

      <Header
        title={params?.action === 'edit' ? 'Edit Voice' : 'Generate Voice'}
        variant="stack"
        navigation={navigation}
      />

      {isLoading && <Loading />}

      <ScrollView style={styles.mainView} showsVerticalScrollIndicator={false}>
        <SelectorDropdown
          title="Gender"
          pickerRef={genderSheetRef}
          selectedOption={selectedGender}
          setSelectedOption={setGenderSelect}
          options={getLabel('Gender')}
        />

        <SelectorDropdown
          title="Age"
          pickerRef={ageSheetRef}
          selectedOption={selectedAge}
          setSelectedOption={setAgeSelect}
          options={voiceParameters?.ages as Record<string, string>[]}
          optionProps={{
            id: 'code',
            title: 'name',
          }}
          position={0.7}
        />

        <SelectorDropdown
          title="Accent"
          pickerRef={accentSheetRef}
          selectedOption={selectedAccent}
          setSelectedOption={setAccentSelect}
          options={getLabel('Accent')}
          position={0.63}
        />

        <SliderRange
          title="Accent Strength"
          progressLength={voiceParameters?.minimum_accent_strength as number}
          maxLength={voiceParameters?.maximum_accent_strength as number}
          handleSliderValueChange={handleSliderValueChange}
          disable={params?.action === 'edit'}
        />

        {!params?.action && (
          <TextArea
            textRef={voiceText}
            onChange={(value, _isPaste) => {
              voiceText.current.value = value;
            }}
            maxLength={
              subscription?.remaining_characters > 300 ? 300 : subscription?.remaining_characters
            }
            remainingLength={subscription?.remaining_characters ?? 0}
          />
        )}

        {generateVoiceResult?.isSuccess && (
          <AudioPlayer fileName={generateVoiceResult?.data?.fileName} />
        )}

        {params?.action && params?.preview_url && (
          <AudioPlayer
            filePath={params?.preview_url}
            title={params?.description}
            autoPlay={false}
            download={false}
          />
        )}

        {!(generateVoiceResult?.isSuccess || params?.action) && (
          <View style={styles.mb}>
            <Button
              title="Generate"
              onPress={handleVoiceGenerate}
              loading={generateVoiceResult?.isLoading}
              disabled={generateVoiceResult?.isLoading}
            />
          </View>
        )}

        <View style={styles.mb}>
          <Button
            title={params?.action === 'edit' ? 'Edit Voice' : 'Create Voice'}
            variant={generateVoiceResult?.isSuccess || params?.action ? '' : 'muted'}
            loading={createVoiceResult?.isLoading || editVoiceResult?.isLoading}
            disabled={
              (!generateVoiceResult?.isSuccess && !params?.action) ||
              createVoiceResult?.isLoading ||
              editVoiceResult?.isLoading
            }
            onPress={handleAddVoiceButton}
          />
        </View>
      </ScrollView>
    </GradientView>
  );
};

const styles = StyleSheet.create({
  mainView: {
    flex: 1,
  },
  textWhite: {
    color: 'white',
  },
  mb: {
    marginBottom: 20,
  },
  popupContainer: {
    padding: 10,
    paddingTop: 0,
  },
  popupHeader: {
    flexDirection: 'row',
    gap: 10,
    position: 'absolute',
    paddingLeft: 10,
    top: -25,
  },
  popupHeaderText: {
    color: '#979797',
    fontSize: 12,
  },
  popupBody: {
    marginTop: 10,
  },
  popupBodyTitle: {
    marginTop: 20,
  },
  popupTextField: {
    width: '100%',
    borderColor: '#979797',
    borderWidth: 1,
    borderRadius: 10,
    height: 40,
    paddingLeft: 10,
    paddingRight: 10,
    marginTop: 5,
  },
});

export default GenerateVoiceScreen;
