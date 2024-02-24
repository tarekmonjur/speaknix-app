import React from 'react';
import {View, Text, StyleSheet, TouchableOpacity, ScrollView} from 'react-native';
import { LINK_COLOR } from '../../types';
import { VoiceCircleIcon, ExpandIcon, DeleteIcon, BackButtonIcon } from '../../components/icons';
import GradientView from '../../components/common/GradientView';
import { StackScreenProps } from '@react-navigation/stack';
import { RootStackParamList } from '../../types';
import Header from '../../components/common/Header';

interface GeneratedVoiceScreenProp extends StackScreenProps<RootStackParamList, 'GeneratedVoice'> { };

const GeneratedVoice: React.FC<GeneratedVoiceScreenProp> = ({ navigation }): React.JSX.Element => {
  return (
    <GradientView>
      <Header title="Generated Voice" variant='stack' navigation={navigation} />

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

    </GradientView>
  );
};

// @ts-ignore
const styles = StyleSheet.create({
  title: {
      fontSize: 26,
      fontWeight: 'bold',
      textAlign: 'center',
      marginBottom: 10,
      marginTop: 30,
  },
  textWhite: {
      color: 'white',
  },
  genVoiceView: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginTop: 8,
      marginBottom: 8,
      backgroundColor: LINK_COLOR,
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
