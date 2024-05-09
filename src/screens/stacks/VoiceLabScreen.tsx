import { StackScreenProps } from '@react-navigation/stack';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import GradientView from '../../components/common/GradientView';
import Header from '../../components/common/Header';
import VoiceCard from '../../components/common/VoiceCard';
import Button from '../../components/widgets/Button';
import { RootStackParamList } from '../../types';

interface VoiceLabAddScreenProp extends StackScreenProps<RootStackParamList, 'VoiceLabAdd'> {}

const VoiceLabAddScreen: React.FC<VoiceLabAddScreenProp> = ({ navigation }): React.JSX.Element => {
  return (
    <GradientView>
      <Header title="Generate Voice" variant="stack" navigation={navigation} />

      <View style={styles.mainView}>
        <Button
          title="Add Voice"
          variant="add"
          onPress={() => navigation.navigate('GenerateVoice')}
        />

        <Text style={styles.projectTitleText}>Voice List</Text>

        <ScrollView style={styles.mainView} showsVerticalScrollIndicator={false}>
          <VoiceCard
            title="Alexa"
            variant="history"
            age="Middle Aged"
            accent="European"
            gender="Female"
            voiceId={123456}
          />

          <VoiceCard
            title="Alexa"
            variant="history"
            age="Middle Aged"
            accent="European"
            gender="Female"
            voiceId={123456}
          />

          <VoiceCard
            title="Alexa"
            variant="history"
            age="Middle Aged"
            accent="European"
            gender="Female"
            voiceId={123456}
          />
        </ScrollView>
      </View>
    </GradientView>
  );
};

const styles = StyleSheet.create({
  mainView: {
    flex: 1,
  },
  projectTitleText: {
    color: '#fff',
    marginTop: 30,
    paddingLeft: 10,
    marginBottom: 5,
    fontSize: 16,
  },
});

export default VoiceLabAddScreen;
