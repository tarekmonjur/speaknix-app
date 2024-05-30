import React, { useEffect, useState } from 'react';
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
  optionProps?: Record<string, string | number>;
  options?: any[];
  defaultOptions?: any[];
  setSelectedOption?: (arg1: ISelectedOption) => void;
  onClose?: () => void;
  children?: React.ReactNode;
}

type Records = Record<string, any>[];

const BottomSheet: React.FC<BottomSheetProps> = ({ children, ...rest }) => {
  const {
    bottomSheetRef,
    variant,
    title,
    optionProps,
    options,
    defaultOptions,
    height = 500,
    setSelectedOption,
    onClose,
  } = rest;
  const optionProperty = optionProps ?? {
    id: 'id',
    title: 'title',
  };

  const [bottomSheetOptions, setOptions] = useState<any[]>((options?.length && [...options]) || []);
  const [bottomSheetDefaultOptions, setDefaultOptions] = useState<any[]>(
    (defaultOptions?.length && [...defaultOptions]) || [],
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

    setDefaultOptions(prevOptions =>
      prevOptions.map(option =>
        option[optionProperty.id] === id
          ? { ...option, isSelected: true }
          : { ...option, isSelected: false },
      ),
    );

    let isDefault = false;
    let findOption = bottomSheetOptions.find(option => option[optionProperty.id] === id);
    if (!findOption) {
      findOption = bottomSheetDefaultOptions.find(option => option[optionProperty.id] === id);
      isDefault = true;
    }
    setSelectedOption &&
      setSelectedOption({
        id: findOption?.[optionProperty.id],
        value: findOption?.[optionProperty.title],
        isDefault,
      });
  };

  const handleDefaultSelectOption = (item: Record<string, any>) => {
    setOptions(prevOptions =>
      prevOptions.map(option =>
        (item?.[optionProperty.id] && option[optionProperty.id] === item?.[optionProperty.id]) ||
        (item?.[optionProperty.title] &&
          option[optionProperty.title] === item?.[optionProperty.title])
          ? { ...option, isSelected: true }
          : { ...option, isSelected: false },
      ),
    );
    setSelectedOption &&
      setSelectedOption({
        id: item?.[optionProperty.id] || item?.[optionProperty.title] || '',
        value: item?.[optionProperty.title] || '',
      });
  };

  // LIST OF ITEMS RENDERER..
  const renderDefaultItems = (items: Records) => {
    return (
      items?.length &&
      items.map((item, index) => {
        return (
          <TouchableOpacity
            key={index + item?.[optionProperty.id]}
            style={styles.pickerSelect}
            onPress={() => handleDefaultSelectOption(item)}>
            <View style={styles.leftContainer}>
              <Text style={styles.title}>{item?.[optionProperty.title]}</Text>
            </View>

            <View style={styles.rightContainer}>
              {item?.isSelected ? <SmallTickIcon /> : <PlusIcon />}
            </View>
          </TouchableOpacity>
        );
      })
    );
  };

  const renderVoiceItems = (items: Records) => {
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
            key={index + item?.voice_id}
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

  const renderModelItems = (items: Records) => {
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
            key={index + item?.model_id}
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

  useEffect(() => {
    if (options?.length && !bottomSheetOptions?.length) {
      setOptions(options);
    }
    if (defaultOptions?.length && !bottomSheetDefaultOptions?.length) {
      setDefaultOptions(defaultOptions);
    }
  }, [options, defaultOptions]);

  const renderItem = (items: Records, defaultItems: Records = []) => {
    switch (variant?.toUpperCase()) {
      case 'VOICE':
        optionProperty.id = 'voice_id';
        optionProperty.title = 'name';
        if (Array.isArray(defaultItems) && Array.isArray(items)) {
          const itemsIds = items.map(item => item[optionProperty.id]);
          defaultItems = defaultItems.filter(item => !itemsIds.includes(item[optionProperty.id]));
        }
        return (
          <>
            {Array.isArray(items) && Boolean(items.length) && (
              <View style={styles.leftContainer}>
                <Text style={styles.subText}>Generated Voices</Text>
              </View>
            )}
            {Array.isArray(items) && Boolean(items.length) && renderVoiceItems(items)}
            {Array.isArray(defaultItems) && Boolean(defaultItems.length) && (
              <View style={[styles.leftContainer, { marginTop: 10 }]}>
                <Text style={styles.subText}>Premade Voices</Text>
              </View>
            )}
            {Array.isArray(defaultItems) &&
              Boolean(defaultItems.length) &&
              renderVoiceItems(defaultItems)}
          </>
        );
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
            <View style={{ alignItems: 'flex-end'}}>
              <TouchableOpacity
                onPress={() => {
                  onClose && onClose();
                  bottomSheetRef?.current?.close();
                }}>
                <View>
                  <CrossRoundedIcon />
                </View>
              </TouchableOpacity>
            </View>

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
                  onPress={() => {
                    bottomSheetRef?.current?.close();
                  }}>
                  <MIcon name="close" size={24} color={'white'} />
                </TouchableOpacity>
              </View>
            </View>

            {renderItem(bottomSheetOptions, bottomSheetDefaultOptions)}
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
  subText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 10,
    textAlign: 'left',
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
