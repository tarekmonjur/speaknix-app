import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from "react-native";
import RBSheet from 'react-native-raw-bottom-sheet';
import { SmallTickIcon, PlusIcon, CrossIcon, CrossRoundedIcon } from '../icons.tsx';
import { LINK_COLOR } from '../../types';

interface BottomSheetProps {
  bottomSheetRef: React.RefObject<RBSheet>;
  variant?: string;
  height?: number;
  title?: string;
  options?: any[];
  setSelectedOption?: (arg1: string) => void;
  children?: React.ReactNode;
}

const BottomSheet: React.FC<BottomSheetProps> = ({ children, ...rest }) => {
  const {
    bottomSheetRef,
    variant,
    title,
    options,
    height = 500,
    setSelectedOption,
  } = rest;

  const [bottomSheetOptions, setOptions] = useState<any[]>(() => options?.length && [...options] || []);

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
    setSelectedOption && setSelectedOption(findOption?.title);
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

  switch (variant?.toUpperCase()) {
    case "POPUP":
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
              backgroundColor: 'white',
            },
            container: {
              borderTopLeftRadius: 20,
              borderTopRightRadius: 20,
              backgroundColor: 'white',
              height,
            },
          }}>
          <View style={styles.mainView}>
            {/* Your X button component goes here */}
            <TouchableOpacity
              style={styles.xButton}
              onPress={() => {
                bottomSheetRef?.current?.close();
              }}>
              <CrossRoundedIcon />
            </TouchableOpacity>

            {title && <Text style={styles.mainText}>{title}</Text>}

            <View>
              {children}
            </View>
          </View>
        </RBSheet>
      );

    default:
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
              backgroundColor: LINK_COLOR,
            },
            container: {
              borderTopLeftRadius: 20,
              borderTopRightRadius: 20,
              backgroundColor: LINK_COLOR,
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
  }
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
    backgroundColor: LINK_COLOR,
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
