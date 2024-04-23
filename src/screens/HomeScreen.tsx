import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import RBSheet from 'react-native-raw-bottom-sheet';
import { useSelector } from 'react-redux';
import { DownloadIcon, MusicPlayIcon, MusicRecapIcon } from '../../src/components/icons';
import GradientView from '../components/common/GradientView';
import Header from '../components/common/Header';
import PickerSelector from '../components/common/PickerSelector';
import TextArea from '../components/widgets/TextArea';
import { fetchMOdels, fetchVoices, modelsSelector, voicesSelector } from '../store';
import { useAppDispatch } from '../store/hooks';
import { IUnSafeObject } from '../types';

const voiceOptions = [
  {
    id: 1,
    title: 'Emual',
    isSelected: true,
  },
  {
    id: 2,
    title: 'Zara',
    isSelected: false,
  },
  {
    id: 3,
    title: 'Razsti',
    isSelected: false,
  },
  {
    id: 4,
    title: 'Barbara',
    isSelected: false,
  },
  {
    id: 5,
    title: 'Riban',
    isSelected: false,
  },
  {
    id: 6,
    title: 'Fernandez',
    isSelected: false,
  },
  {
    id: 7,
    title: 'Rabista',
    isSelected: false,
  },
];

const languageOptions = [
  {
    id: 1,
    title: 'English',
    isSelected: true,
  },
  {
    id: 2,
    title: 'Portuguese',
    isSelected: false,
  },
  {
    id: 3,
    title: 'French',
    isSelected: false,
  },
  {
    id: 4,
    title: 'German',
    isSelected: false,
  },
  {
    id: 5,
    title: 'Japanese',
    isSelected: false,
  },
  {
    id: 6,
    title: 'Hindi',
    isSelected: false,
  },
  {
    id: 7,
    title: 'Bangla',
    isSelected: false,
  },
];

const HomeScreen = (): React.JSX.Element => {
  const dispatch = useAppDispatch();
  const voices = useSelector(voicesSelector);
  const models = useSelector(modelsSelector);
  const voicesBottomSheetRef = useRef<RBSheet>(null);
  const languagesBottomSheetRef = useRef<RBSheet>(null);
  const [selectedVoice, setSelectedVoice] = useState<String>('my voice');
  const [selectedLang, setSelectedLang] = useState<String>('');

  useEffect(() => {
    if (!voices) {
      dispatch(fetchVoices(false));
    }
    if (!models) {
      dispatch(fetchMOdels());
    }
  });

  console.log('VOICES:', voices);
  console.log('MODELS:', models);

  console.log('SELECTED VOICE:', selectedVoice);
  console.log('SELECTED LANG: ', selectedLang);

  return (
    <GradientView>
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
        selectedOption={selectedLang}
        setSelectedOption={setSelectedLang}
      />

      <TextArea />

      <View style={styles.playerController}>
        <View style={[styles.iconWrapper, styles.helperIcon]}>
          <MusicRecapIcon />
        </View>

        <View style={styles.iconWrapper}>
          <MusicPlayIcon />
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
