import React from 'react';
import {View, Text, StyleSheet, TouchableOpacity, ScrollView} from 'react-native';
import {PRIMARY_COLOR, PRIMARY_BTN_COLOR} from '../components/colors';
import { VoiceCircleIcon, ExpandIcon, DeleteIcon } from '../components/icons';

const GeneratedVoice = (): React.JSX.Element => {
  return (
    <View style={styles.mainView}>
      <Text style={[styles.textWhite, styles.title]}>Generated Voice</Text>

      <ScrollView>
        <View style={styles.genVoiceView}>
          <View style={styles.genVoiceMainIcon}>
            <VoiceCircleIcon />

            <View style={styles.genVoiceTitleWrapper}>
              <Text style={[styles.textWhite, styles.genVoiceTitleMainText]}>Did you know that...</Text>
              <Text style={[styles.textWhite, styles.genVoiceDateText]}>Zara 23-6-2024</Text>
            </View>
          </View>

          <View style={styles.genVoiceIconContainer}>
            <TouchableOpacity>
              <ExpandIcon />
            </TouchableOpacity>

            <TouchableOpacity>
              <DeleteIcon />
            </TouchableOpacity>
          </View>
        </View>


        <View style={styles.genVoiceView}>
          <View style={styles.genVoiceMainIcon}>

            <VoiceCircleIcon />

            <View style={styles.genVoiceTitleWrapper}>
              <Text style={[styles.textWhite, styles.genVoiceTitleMainText]}>There was a kingdom...</Text>
              <Text style={[styles.textWhite, styles.genVoiceDateText]}>Zara 23-6-2024</Text>
            </View>
          </View>

          <View style={styles.genVoiceIconContainer}>
            <TouchableOpacity>
              <ExpandIcon />
            </TouchableOpacity>

            <TouchableOpacity>
              <DeleteIcon />
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

    </View>
  );
};

// @ts-ignore
const styles = StyleSheet.create({
  mainView: {
        flex: 1,
        padding: 10,
        backgroundColor: PRIMARY_COLOR,
  },
  title: {
      marginTop: 60,
      fontSize: 26,
      fontWeight: 'bold',
      textAlign: 'center',
      marginBottom: 10,
  },
  textWhite: {
      color: 'white',
  },
  genVoiceView: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginTop: 8,
      marginBottom: 8,
      backgroundColor: PRIMARY_BTN_COLOR,
      padding: 10,
      borderRadius: 10,
  },
  genVoiceMainIcon: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  genVoiceTitleWrapper: {
    marginLeft: 20,
  },
  genVoiceIconContainer: {
    flexDirection: 'row',
    gap: 15,
    alignItems: 'center',
    marginRight: 10,
  },
  genVoiceTitleMainText: { fontSize: 16 },
  genVoiceDateText: { fontSize: 12, color: '#DDDDDD', marginTop: 3 },
});

export default GeneratedVoice;
