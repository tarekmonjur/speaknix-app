import React from 'react';
import { ScrollView } from 'react-native';
import GradientView from '../../components/common/GradientView';
import Header from '../../components/common/Header';
import { StackScreenProps } from '@react-navigation/stack';
import { RootStackParamList } from '../../types';
import VoiceCard from '../../components/common/VoiceCard';

interface VoiceHistoryScreenProp extends StackScreenProps<RootStackParamList, 'VoiceHistory'> { };

const VoiceHistoryScreen: React.FC<VoiceHistoryScreenProp> = ({ navigation }): React.JSX.Element => {
    return (
        <GradientView>
            <Header title="Voice History" variant='stack' navigation={navigation} />

            <ScrollView showsVerticalScrollIndicator={false}>
                <VoiceCard
                    title="Alexa"
                    variant="history"
                    age="Middle Aged"
                    accent="European"
                    gender="Female"
                    voiceId={123456}
                    onUsePress={() => console.log("PRESSED FOR USE")}
                    onEditPress={() => navigation.navigate("EditVoice")}
                    onDeletePress={() => console.log("PRESSED FOR DELETE")}
                />

                <VoiceCard
                    title="Stella"
                    variant="history"
                    age="Young"
                    accent="Spanish"
                    gender="Female"
                    voiceId={780866}
                    onUsePress={() => console.log("PRESSED FOR USE")}
                    onEditPress={() => navigation.navigate("EditVoice")}
                    onDeletePress={() => console.log("PRESSED FOR DELETE")}
                />

                <VoiceCard
                    title="Richard"
                    variant="history"
                    age="Young"
                    accent="American"
                    gender="Male"
                    voiceId={123456}
                    onUsePress={() => console.log("PRESSED FOR USE")}
                    onEditPress={() => navigation.navigate("EditVoice")}
                    onDeletePress={() => console.log("PRESSED FOR DELETE")}
                />
            </ScrollView>
        </GradientView>
    );
};

export default VoiceHistoryScreen;