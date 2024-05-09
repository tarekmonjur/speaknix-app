import React, { useRef } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  StyleSheet,
  Text,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import RBSheet from 'react-native-raw-bottom-sheet';
import { ISelectedOption } from '../../types';
import { EnglishFlagIcon, VoiceAssistanceIcon } from '../icons';
import BottomSheet from '../widgets/BottomSheet';

// GETTING ACTUAL SCREEN HEIGHT FOR ALL KIND OF DEVICE SCREEN..
const screenHeight = Dimensions.get('window').height;

interface PickerProp {
  variant?: 'voice' | 'model';
  loading?: boolean;
  pickerOptions?: any[];
  pickerDefaultOptions?: any[];
  selectedOption?: ISelectedOption;
  setSelectedOption?: any;
}

const PickerSelector = ({
  variant,
  loading,
  pickerOptions,
  pickerDefaultOptions,
  selectedOption,
  setSelectedOption,
}: PickerProp): React.JSX.Element => {
  const pickerRef = useRef<RBSheet>(null);

  const optionProperty = {
    id: 'id',
    title: 'title',
  };

  // VIEW THE SELECTED OPTION..
  const selectOptionText = (): String => {
    if (variant?.toUpperCase() === 'MODEL') {
      if (!selectedOption?.value) {
        return 'Select Voice Model';
      } else {
        return `${selectedOption?.value ?? ''}`;
      }
    } else {
      if (!selectedOption?.value) {
        return 'Select Voice';
      } else {
        return `${selectedOption?.value ?? ''}`;
      }
    }
  };

  return (
    <View>
      {(pickerDefaultOptions || pickerOptions) &&
        (pickerDefaultOptions?.length > 0 || pickerOptions?.length > 0) && (
          <BottomSheet
            bottomSheetRef={pickerRef}
            variant={variant}
            title={variant?.toUpperCase() === 'MODEL' ? 'Select Model' : 'Select Voice'}
            optionProperty={optionProperty}
            options={pickerOptions}
            defaultOptions={pickerDefaultOptions}
            setSelectedOption={setSelectedOption}
            height={screenHeight * (variant?.toUpperCase() === 'MODEL' ? 0.7 : 0.8)}
          />
        )}

      <TouchableWithoutFeedback onPress={() => pickerRef?.current?.open()}>
        <View style={styles.pickerSelect}>
          <View style={styles.leftContainer}>
            <Text style={styles.pickerSelectText}>{selectOptionText()}</Text>
          </View>

          <View style={styles.rightContainer}>
            {loading ? (
              <ActivityIndicator size={'small'} color={'white'} />
            ) : variant?.toUpperCase() === 'MODEL' ? (
              <EnglishFlagIcon />
            ) : (
              <VoiceAssistanceIcon />
            )}
          </View>
        </View>
      </TouchableWithoutFeedback>
    </View>
  );
};

const styles = StyleSheet.create({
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
});

export default PickerSelector;
