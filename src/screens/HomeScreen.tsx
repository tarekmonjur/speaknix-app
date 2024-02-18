import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableWithoutFeedback,
  Dimensions
} from 'react-native';
import {
  VoiceAssistanceIcon,
  MusicRecapIcon,
  MusicPlayIcon,
  DownloadIcon,
  EnglishFlagIcon,
} from '../../src/components/icons';
import BottomSheet from '../../src/components/widgets/BottomSheet';
import RBSheet from 'react-native-raw-bottom-sheet';
import { PRIMARY_BTN_COLOR } from '../components/colors';

// GETTING ACTUAL SCREEN HEIGHT FOR ALL KIND OF DEVICE SCREEN..
const screenHeight = Dimensions.get('window').height;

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
    <View style={styles.mainView}>
      <BottomSheet
        bottomSheetRef={voicesBottomSheetRef}
        title={"Select Voice"}
        options={voiceOptions}
        setSelectedOption={setSelectedVoice}
        height={screenHeight * 0.8}
      />

      <BottomSheet
        bottomSheetRef={languagesBottomSheetRef}
        title={"Select Langauge"}
        options={languageOptions}
        setSelectedOption={setSelectedLang}
        height={screenHeight * 0.8}
      />

      <Text style={styles.title}>Genarate Voice AI</Text>

      <TouchableWithoutFeedback
        onPress={() => voicesBottomSheetRef?.current?.open()}>
        <View style={styles.pickerSelect}>
          <View style={styles.leftContainer}>
            <Text style={styles.pickerSelectText}>Alexa</Text>
          </View>

          <View style={styles.rightContainer}>
            <VoiceAssistanceIcon />
          </View>
        </View>
      </TouchableWithoutFeedback>

      <TouchableWithoutFeedback
        onPress={() => languagesBottomSheetRef?.current?.open()}>
        <View style={styles.pickerSelect}>
          <View style={styles.leftContainer}>
            <Text style={styles.pickerSelectText}>English</Text>
          </View>

          <View style={styles.rightContainer}>
            <EnglishFlagIcon />
          </View>
        </View>
      </TouchableWithoutFeedback>

      <View style={styles.multilineTextFieldWrapper}>
        <TextInput
          multiline={true}
          style={styles.multilineTextInput}
          placeholder="Type your text here..."
          placeholderTextColor="gray"
        />
      </View>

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
    </View>
  );
};

const styles = StyleSheet.create({
  mainView: {
    flex: 1,
    backgroundColor: '#100b36',
    padding: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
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

  multilineTextFieldWrapper: {
    width: '100%',
    marginBottom: 10,
  },
  multilineTextInput: {
    backgroundColor: '#0c0730',
    color: 'white',
    padding: 10,
    fontSize: 15,
    borderWidth: 1,
    borderColor: PRIMARY_BTN_COLOR,
    borderRadius: 5,
    width: '100%',
    marginBottom: 15,
    height: 200,
    paddingTop: 15,
  },

  // PLAYER..
  playerController: {
    flexDirection: 'row',
  },
  iconWrapper: {
    marginHorizontal: 10,
  },
  helperIcon: {
    marginTop: 15,
  },
});

export default HomeScreen;
