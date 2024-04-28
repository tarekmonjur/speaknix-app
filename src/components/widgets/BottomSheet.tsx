import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import RBSheet from 'react-native-raw-bottom-sheet';
import MIcon from 'react-native-vector-icons/MaterialCommunityIcons';
import { ISelectedOption, LINK_COLOR } from '../../types';
import { CrossRoundedIcon, PlusIcon, SmallTickIcon } from '../icons.tsx';

interface BottomSheetProps {
  bottomSheetRef: React.RefObject<RBSheet>;
  variant?: string;
  height?: number;
  title?: string;
  options?: any[];
  setSelectedOption?: (arg1: ISelectedOption) => void;
  children?: React.ReactNode;
}

const BottomSheet: React.FC<BottomSheetProps> = ({ children, ...rest }) => {
  const { bottomSheetRef, variant, title, options, height = 500, setSelectedOption } = rest;
  const optionProperty = {
    id: 'id',
    title: 'title',
  };

  const [bottomSheetOptions, setOptions] = useState<any[]>(
    () => (options?.length && [...options]) || [],
  );

  // CHANGE THE OPTION WHEN CLICKS ON OTHER OPTION..
  const handleSelectOption = (id: number) => {
    setOptions(prevOptions =>
      prevOptions.map(option =>
        option[optionProperty.id] === id
          ? { ...option, isSelected: true }
          : { ...option, isSelected: false },
      ),
    );

    const findOption = bottomSheetOptions.find(option => option[optionProperty.id] === id);
    setSelectedOption &&
      setSelectedOption({
        id: findOption?.[optionProperty.id],
        value: findOption?.[optionProperty.title],
      });
  };

  // LIST OF ITEMS RENDERER..
  const renderDefaultItems = (items: Record<string, any>[]) => {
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

  const renderVoiceItems = (items: Record<string, any>[]) => {
    if (!Array.isArray(items) || !items.length) {
      return (
        <View style={styles.leftContainer}>
          <Text style={styles.title}>No items available</Text>
        </View>
      );
    }
    return (
      items?.length &&
      items.map((item, index) => {
        return (
          <TouchableOpacity
            key={index}
            style={styles.pickerSelect}
            onPress={() => handleSelectOption(item?.voice_id)}>
            <View style={styles.leftContainer}>
              <Text style={styles.title}>{item.name}</Text>
              <View style={styles.label}>
                {Object.entries(item.labels).map(([key, value]) => {
                  return <Text style={styles.labelItem}>{`${key}: ${value}`}</Text>;
                })}
              </View>
            </View>

            <View style={styles.rightContainer}>
              {item?.isSelected ? <SmallTickIcon /> : <PlusIcon />}
            </View>
          </TouchableOpacity>
        );
      })
    );
  };

  const renderModelItems = (items: Record<string, any>[]) => {
    if (!Array.isArray(items) || !items.length) {
      return (
        <View style={styles.leftContainer}>
          <Text style={styles.title}>No items available</Text>
        </View>
      );
    }
    return (
      items?.length &&
      items.map((item, index) => {
        return (
          <TouchableOpacity
            key={index}
            style={styles.pickerSelect}
            onPress={() => handleSelectOption(item?.model_id)}>
            <View style={styles.leftContainer}>
              <Text style={styles.title}>{item.name}</Text>
              <Text style={[styles.title, { fontWeight: 'normal' }]}>{item.description}</Text>
            </View>

            <View style={styles.rightContainer}>
              {item?.isSelected ? <SmallTickIcon /> : <PlusIcon />}
            </View>
          </TouchableOpacity>
        );
      })
    );
  };

  const renderItem = (items: Record<string, any>[]) => {
    switch (variant?.toUpperCase()) {
      case 'VOICE':
        optionProperty.id = 'voice_id';
        optionProperty.title = 'name';
        return renderVoiceItems(items);
      case 'MODEL':
        optionProperty.id = 'model_id';
        optionProperty.title = 'name';
        return renderModelItems(items);
      default:
        return renderDefaultItems(items);
    }
  };

  switch (variant?.toUpperCase()) {
    case 'POPUP':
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

            <View>{children}</View>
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
            <View style={{ flex: 1, flexDirection: 'row' }}>
              <View style={{ flexGrow: 1, alignItems: 'center', alignContent: 'center' }}>
                {title && <Text style={styles.mainText}>{title}</Text>}
              </View>

              <View style={{ alignItems: 'flex-end' }}>
                <TouchableOpacity
                  // style={styles.xButton}
                  onPress={() => {
                    console.log('close...');
                    bottomSheetRef?.current?.close();
                  }}>
                  <MIcon name="close" size={24} color={'white'} />
                </TouchableOpacity>
              </View>
            </View>

            {renderItem(bottomSheetOptions)}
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
    paddingTop: 0,
  },
  xButton: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'green',
    position: 'absolute',
    top: -10,
    right: 0,
    paddingTop: 20,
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
    borderColor: 'lightgray',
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
  label: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', marginTop: 3 },
  labelItem: {
    backgroundColor: LINK_COLOR,
    color: 'white',
    borderColor: 'lightgray',
    alignItems: 'center',
    width: 'auto',
    marginRight: 5,
    marginBottom: 5,
    borderWidth: 1,
    padding: 3,
    paddingLeft: 5,
    paddingRight: 5,
    borderRadius: 12,
  },
});

export default BottomSheet;
