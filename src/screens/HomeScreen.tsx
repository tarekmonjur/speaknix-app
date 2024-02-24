import React, { useRef, useState } from 'react';
import {
  View,
  StyleSheet,
} from 'react-native';
import {
  MusicRecapIcon,
  MusicPlayIcon,
  DownloadIcon,
} from '../../src/components/icons';
import RBSheet from 'react-native-raw-bottom-sheet';
import GradientView from '../components/common/GradientView';
import TextArea from '../components/widgets/TextArea';
import Header from '../components/common/Header';
import PickerSelector from '../components/widgets/PickerSelector';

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
  }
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
  }
];

const HomeScreen = (): React.JSX.Element => {
  const voicesBottomSheetRef = useRef<RBSheet>(null);
  const languagesBottomSheetRef = useRef<RBSheet>(null);
  const [selectedVoice, setSelectedVoice] = useState<string>('');
  const [selectedLang, setSelectedLang] = useState<string>('');

  console.log("SELECTED VOICE: ", selectedVoice);
  console.log("SELECTED LANG: ", selectedLang);

  return (
    <GradientView>
      <Header title="Genarate Voice AI" />

      <PickerSelector
        pickerRef={voicesBottomSheetRef}
        pickerOptions={voiceOptions}
        selectedOption={selectedVoice}
        setSelectedOption={setSelectedVoice}
      />

      <PickerSelector
        pickerRef={languagesBottomSheetRef}
        variant='lang'
        pickerOptions={languageOptions}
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
  pickerSelect: {
    backgroundColor: '#150e48',
    width: '100%',
    marginBottom: 15,
    padding: 10,
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: 5,
    borderColor: '#150e48',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  leftContainer: {
    flex: 1,
  },
  rightContainer: {
    marginLeft: 10,
  },
  pickerSelectText: {
    color: 'white',
    fontSize: 15,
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
