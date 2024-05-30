import { useEffect, useState } from 'react';
import { Dimensions, StyleSheet, Text, TextInput, View } from 'react-native';
import BottomSheet from '../widgets/BottomSheet';
import Button from '../widgets/Button';

const screenHeight = Dimensions.get('window').height;

const AddVoicePopup: React.FC<Record<string, any>> = ({ ...rest }): React.ReactElement => {
  const {
    buttonLabel,
    selectedGender,
    selectedAge,
    selectedAccent,
    voiceTitle,
    voiceDescription,
    handleAddVoice,
    createVoicePopupRef,
    onClose,
    loading = false,
    disabled = false,
  } = rest;
  const [title, setTitle] = useState(voiceTitle?.value);
  const [description, setDescription] = useState(voiceDescription?.value);

  useEffect(() => {
    setTitle(voiceTitle?.value);
    setDescription(voiceDescription?.value);
  }, [voiceTitle?.value, voiceDescription?.value]);

  return (
    <BottomSheet
      bottomSheetRef={createVoicePopupRef}
      variant="popup"
      height={screenHeight * 0.8 - 300}
      onClose={onClose}>
      <View style={styles.popupContainer}>
        <View style={styles.popupHeader}>
          <Text style={styles.popupHeaderText}>{selectedGender && selectedGender?.value}</Text>
          <Text style={styles.popupHeaderText}>{selectedAge && selectedAge?.value}</Text>
          <Text style={styles.popupHeaderText}>{selectedAccent && selectedAccent?.value}</Text>
        </View>

        <View style={styles.popupBody}>
          <Text style={styles.popupBodyTitle}>Voice Title</Text>
          <TextInput
            value={title}
            style={styles.popupTextField}
            onChangeText={value => {
              voiceTitle.value = value;
              setTitle(value);
            }}
          />

          <Text style={styles.popupBodyTitle}>Description</Text>
          <TextInput
            value={description}
            multiline
            style={[styles.popupTextField, { height: 70 }]}
            onChangeText={value => {
              voiceDescription.value = value;
              setDescription(value);
            }}
          />

          <View style={{ marginTop: 20 }}>
            <Button title={buttonLabel} onPress={handleAddVoice} loading={loading} disabled={disabled} />
          </View>
        </View>
      </View>
    </BottomSheet>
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

export default AddVoicePopup;
