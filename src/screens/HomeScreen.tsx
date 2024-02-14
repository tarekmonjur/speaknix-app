import React, {useRef} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableWithoutFeedback,
} from 'react-native';
import {
  VoiceAssistanceIcon,
  MusicRecapIcon,
  MusicPlayIcon,
  DownloadIcon,
  EnglishFlagIcon,
} from '../../src/components/icons';
import BottomSheet from '../../src/components/widgets/BottomSheet';

const HomeScreen = () => {
  const bottomSheetRef = useRef();

  return (
    <View style={styles.mainView}>
      <BottomSheet bottomSheetRef={bottomSheetRef} height={500} />

      <Text style={styles.title}>Genarate Voice AI</Text>

      <TouchableWithoutFeedback onPress={() => bottomSheetRef?.current?.open()}>
        <View style={styles.pickerSelect}>
          <View style={styles.leftContainer}>
            <Text style={styles.pickerSelectText}>Alexa</Text>
          </View>

          <View style={styles.rightContainer}>
            <VoiceAssistanceIcon />
          </View>
        </View>
      </TouchableWithoutFeedback>

      <TouchableWithoutFeedback onPress={() => bottomSheetRef?.current?.open()}>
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
    borderColor: '#6B83EF',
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
