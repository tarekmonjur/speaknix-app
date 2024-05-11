import { StackScreenProps } from '@react-navigation/stack';
import React, { useEffect, useRef, useState } from 'react';
import { Dimensions, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import RBSheet from 'react-native-raw-bottom-sheet';
import { useSelector } from 'react-redux';
import { AlertNotification, AlertType, AlertVarient } from '../../components/common';
import GradientView from '../../components/common/GradientView';
import Header from '../../components/common/Header';
import Loading from '../../components/common/Loading';
import SelectorDropdown from '../../components/common/SelectorDropdown';
import AudioPlayer from '../../components/widgets/AudioPlayer';
import BottomSheet from '../../components/widgets/BottomSheet';
import Button from '../../components/widgets/Button';
import SliderRange from '../../components/widgets/SliderRange';
import TextArea from '../../components/widgets/TextArea';
import { labelsSelector, useGenerateVoiceMutation, useGetSubscriptionDetailsQuery, voiceParametersSelector } from '../../store';
import { ISelectedOption, RootStackParamList } from '../../types';
import { removeFileFromCacheFolder } from '../../utils';

// GETTING ACTUAL SCREEN HEIGHT FOR ALL KIND OF DEVICE SCREEN..
const screenHeight = Dimensions.get('window').height;

interface GenerateVoiceScreenProp extends StackScreenProps<RootStackParamList, 'GenerateVoice'> {}

const GenerateVoiceScreen: React.FC<GenerateVoiceScreenProp> = ({
  navigation,
}): React.JSX.Element => {
  // const [player, setPlayer] = useState<IPlayer | null>();
  // const [playing, setPlaying] = useState<boolean>(false);
  // const [playLoading, setPlayLoading] = useState<boolean>(false);
  const genderSheetRef = useRef<RBSheet>(null);
  const ageSheetRef = useRef<RBSheet>(null);
  const accentScheetRef = useRef<RBSheet>(null);
  const createVoicePopupRef = useRef<RBSheet>(null);

  const labels = useSelector(labelsSelector);
  const voiceParameters = useSelector(voiceParametersSelector);
  const { data: subscription, isLoading } = useGetSubscriptionDetailsQuery();

  const [selectedGender, setGenderSelect] = useState({} as ISelectedOption);
  const [selectedAge, setAgeSelect] = useState({} as ISelectedOption);
  const [selectedAccent, setAccentSelect] = useState({} as ISelectedOption);
  const voiceText = useRef<any>(null);
  const accentStrength = useRef<number>(0);
  const [generateVoice, generateVoiceResult] = useGenerateVoiceMutation();

  const getLabel = (category: string) => {
    const label = (labels ?? [])?.find(item => item.label === category);
    return (label?.values ?? []) as any[];
  };

  // const initPlayer = async (filePath: string = '') => {
  //   return await InitSoundPlayer({ setPlayer, setPlaying, setPlayLoading, filePath });
  // };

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
    const { valid, message } = handleVoiceGenerateValidation();
    if (!valid) {
      AlertNotification({
        title: 'Required Validation!',
        textBody: message,
        variant: AlertVarient.DIALOG,
        type: AlertType.DANGER,
        button: 'close',
        onPress: () => {},
        onShow: () => {},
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
      // const playSound = await initPlayer(result?.data?.fileName);
      // playSound.play();
      if (previousFile) {
        await removeFileFromCacheFolder(previousFile);
      }
    }
  };

  useEffect(() => {
    accentStrength.current = voiceParameters?.minimum_accent_strength as number;
  });

  return (
    <GradientView>
      {isLoading && <Loading />}
      <BottomSheet
        bottomSheetRef={createVoicePopupRef}
        variant="popup"
        height={screenHeight * 0.8 - 300}>
        <View style={styles.popupContainer}>
          <View style={styles.popupHeader}>
            <Text style={styles.popupHeaderText}>Middle aged</Text>
            <Text style={styles.popupHeaderText}>British</Text>
            <Text style={styles.popupHeaderText}>Female</Text>
          </View>

          <View style={styles.popupBody}>
            <Text style={styles.popupBodyTitle}>Voice Title</Text>
            <TextInput style={styles.popupTextField} />

            <Text style={styles.popupBodyTitle}>Description</Text>
            <TextInput style={[styles.popupTextField, { height: 70 }]} />

            <View style={{ marginTop: 20 }}>
              <Button title="Create Voice" />
            </View>
          </View>
        </View>
      </BottomSheet>

      <Header title="Generate Voice" variant="stack" navigation={navigation} />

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
          pickerRef={accentScheetRef}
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
        />

        <TextArea
          textRef={voiceText}
          onChange={(value, _isPaste) => {
            voiceText.current.value = value;
          }}
          maxLength={300}
          remainingLength={subscription?.remaining_characters ?? 0}
        />

        <AudioPlayer />

        {(
          <View style={styles.mb}>
            <Button
              title="Generate"
              onPress={handleVoiceGenerate}
              loading={generateVoiceResult.isLoading}
              disabled={generateVoiceResult.isLoading}
            />
          </View>
        )}

        <View style={styles.mb}>
          <Button
            title="Create Voice"
            variant="muted"
            onPress={() => createVoicePopupRef.current?.open()}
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
  },
  popupHeader: {
    flexDirection: 'row',
    gap: 10,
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
