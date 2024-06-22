import React from 'react';
import { Dimensions, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { ISelectedOption, SECONDARY_DARK_BG_COLOR } from '../../types';
import { DownArrowIcon } from '../icons';
import BottomSheet from '../widgets/BottomSheet';

// GETTING ACTUAL SCREEN HEIGHT FOR ALL KIND OF DEVICE SCREEN..
const screenHeight = Dimensions.get('window').height;

interface SelectorDropdownProp {
  title: string;
  options?: any[];
  optionProps?: Record<string, string | number>;
  selectedOption?: ISelectedOption;
  onOptionSelected?: () => void;
  setSelectedOption?: any;
  pickerRef: any;
  position?: number;
  disabled?: boolean;
}

const SelectorDropdown = ({
  title,
  pickerRef,
  options,
  optionProps,
  selectedOption,
  setSelectedOption,
  position,
  disabled,
}: SelectorDropdownProp): React.JSX.Element => {
  const optionProperty = optionProps ?? {
    id: 'code',
    title: 'label',
  };

  return (
    <View>
      <BottomSheet
        bottomSheetRef={pickerRef}
        title={`Select ${title}`}
        optionProps={optionProperty}
        options={options}
        setSelectedOption={({ id, value }) => {
          if (typeof id === 'string') {
            id = (id ?? '').toLowerCase().replaceAll(' ', '_');
          }
          setSelectedOption({ id, value });
        }}
        height={screenHeight * (position ?? 0.8)}
      />

      <TouchableOpacity
        style={styles.selectorWrapper}
        disabled={disabled ?? false}
        onPress={() => pickerRef?.current?.open()}>
        <Text style={[styles.textWhite, styles.title]}>{title}</Text>

        <View style={styles.optionPanelWrapper}>
          <Text style={[styles.textWhite, styles.optionSelectedText]}>
            {selectedOption?.value || 'Selected'}
          </Text>
          <DownArrowIcon />
        </View>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  selectorWrapper: {
    backgroundColor: SECONDARY_DARK_BG_COLOR,
    width: '100%',
    padding: 15,
    borderRadius: 10,
    shadowColor: 'black',
    shadowOpacity: 0.2,
    marginTop: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  textWhite: {
    color: 'white',
  },
  title: {
    fontSize: 16,
    color: '#676767',
  },
  optionPanelWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  optionSelectedText: {
    fontSize: 16,
  },
});

export default SelectorDropdown;
