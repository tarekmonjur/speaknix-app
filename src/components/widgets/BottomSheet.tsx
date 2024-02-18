import {View, Text, StyleSheet} from 'react-native';
import RBSheet from 'react-native-raw-bottom-sheet';
import {SmallTickIcon, PlusIcon, CrossIcon} from '../icons.tsx';
import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from "react-native";
import RBSheet from 'react-native-raw-bottom-sheet';
import { SmallTickIcon, PlusIcon, CrossIcon } from '../icons.tsx';
import { PRIMARY_BTN_COLOR } from '../colors';

interface BottomSheetProps {
  bottomSheetRef: React.RefObject<RBSheet>;
  height?: number;
  title?: string;
  options: any[];
  setSelectedOption: (arg1: string) => void;
  // children?: ReactNode;
}

const BottomSheet: React.FC<BottomSheetProps> = ({
  bottomSheetRef,
  title,
  options,
  height = 500,
  setSelectedOption,
}) => {
  const [bottomSheetOptions, setOptions] = useState<any[]>([...options]);

  // CHANGE THE OPTION WHEN CLICKS ON OTHER OPTION..
  const handleSelectOption = (id: number) => {
    setOptions(prevOptions =>
      prevOptions.map(option =>
        option.id === id
          ? { ...option, isSelected: true }
          : { ...option, isSelected: false },
      ),
    );

    const findOption = bottomSheetOptions.find(option => option.id === id);
    setSelectedOption(findOption?.title);
  };

  // LIST OF ITEMS RENDERER..
  const renderItems = (items: any[]) => {
    return (
      items?.length &&
      items.map((item, index) => {
        return (
          <TouchableOpacity
            key={index}
            style={styles.pickerSelect}
            onPress={() => handleSelectOption(item?.id)}>
            <View style={styles.leftContainer}>
              <Text style={styles.title}>{item.title}</Text>
            </View>

            <View style={styles.rightContainer}>
              {item?.isSelected ? <SmallTickIcon /> : <PlusIcon />}
            </View>
          </TouchableOpacity>
        );
      })
    );
  };

  return (
    <RBSheet
      ref={bottomSheetRef}
      closeOnDragDown={true}
      closeOnPressMask={true}
      customStyles={{
        wrapper: {
          backgroundColor: 'transparent',
        },
        draggableIcon: {
          backgroundColor: PRIMARY_BTN_COLOR,
        },
        container: {
          borderTopLeftRadius: 20,
          borderTopRightRadius: 20,
          backgroundColor: PRIMARY_BTN_COLOR,
          height,
        },
      }}>
      <ScrollView style={styles.mainView}>
        {/* Your X button component goes here */}
        <TouchableOpacity
          style={styles.xButton}
          onPress={() => {
            bottomSheetRef?.current?.close();
          }}>
          <CrossIcon />
        </TouchableOpacity>

        {title && <Text style={styles.mainText}>{title}</Text>}

        {renderItems(bottomSheetOptions)}
      </ScrollView>
    </RBSheet>
  );
};


const styles = StyleSheet.create({
  mainView: {
    flex: 1,
    position: 'relative',
    padding: 10,
  },
  xButton: {
    position: 'absolute',
    top: -10,
    right: 5,
    padding: 10,
  },
  mainText: {
    fontSize: 22,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 20,
    textAlign: 'center',
  },
  pickerSelect: {
    backgroundColor: PRIMARY_BTN_COLOR,
    width: '100%',
    padding: 10,
    flexDirection: 'row',
    borderWidth: 2,
    borderRadius: 10,
    borderColor: '#fff',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  leftContainer: {
    flex: 1,
  },
  rightContainer: {
    marginLeft: 10,
  },
  title: {
    color: '#fff',
    fontWeight: 'bold',
  },
});

export default BottomSheet;
