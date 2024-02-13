import { View, Text, StyleSheet } from "react-native";
import RBSheet from 'react-native-raw-bottom-sheet';
import { SmallTickIcon, PlusIcon, CrossIcon } from '../icons.tsx';

interface BottomSheetProps {
  bottomSheetRef: React.RefObject<RBSheet>;
  height?: number;
  // children?: ReactNode;
}

const BottomSheet: React.FC<BottomSheetProps> = ({ bottomSheetRef, height = 500 }) => {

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
          backgroundColor: '#6B83EF'
        },
        container: {
          borderTopLeftRadius: 20,
          borderTopRightRadius: 20,
          backgroundColor: '#6B83EF',
          height,
        }
      }}
    >
      <View style={styles.mainView}>
        {/* Your X button component goes here */}
        <View style={styles.xButton}>
          <CrossIcon />
        </View>

        <Text style={styles.mainText}>Select Voice</Text>

        <View style={styles.pickerSelect}>
          <View style={styles.leftContainer}>
            <Text style={styles.title}>Emual</Text>
          </View>

          <View style={styles.rightContainer}>
            <SmallTickIcon />
          </View>
        </View>

        <View style={styles.pickerSelect}>
          <View style={styles.leftContainer}>
            <Text style={styles.title}>Zara</Text>
          </View>

          <View style={styles.rightContainer}>
            <PlusIcon />
          </View>
        </View>

        <View style={styles.pickerSelect}>
          <View style={styles.leftContainer}>
            <Text style={styles.title}>Razsti</Text>
          </View>

          <View style={styles.rightContainer}>
            <PlusIcon />
          </View>
        </View>

        <View style={styles.pickerSelect}>
          <View style={styles.leftContainer}>
            <Text style={styles.title}>Razsti</Text>
          </View>

          <View style={styles.rightContainer}>
            <PlusIcon />
          </View>
        </View>

        <View style={styles.pickerSelect}>
          <View style={styles.leftContainer}>
            <Text style={styles.title}>Razsti</Text>
          </View>

          <View style={styles.rightContainer}>
            <PlusIcon />
          </View>
        </View>

        <View style={styles.pickerSelect}>
          <View style={styles.leftContainer}>
            <Text style={styles.title}>Razsti</Text>
          </View>

          <View style={styles.rightContainer}>
            <PlusIcon />
          </View>
        </View>

      </View>
    </RBSheet>
  );
};



const styles= StyleSheet.create({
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
    backgroundColor: '#6B83EF',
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
    color: 'white',
    fontWeight: 'bold'
  },
});

export default BottomSheet;
