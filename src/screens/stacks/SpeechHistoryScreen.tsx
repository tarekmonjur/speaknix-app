import React from 'react';
import { StyleSheet, ScrollView } from 'react-native';
import Header from '../../components/common/Header';
import GradientView from '../../components/common/GradientView';
import { StackScreenProps } from '@react-navigation/stack';
import { RootStackParamList } from '../../types';
import SpeechCard from '../../components/widgets/SpeechCard';

interface SpeechHistoryScreenProp extends StackScreenProps<RootStackParamList, 'SpeechHistory'> { };

const SpeechHistoryScreen = ({ navigation }: SpeechHistoryScreenProp): React.ReactElement => {
    return (
        <GradientView>
            <Header title="Speech History" variant='stack' navigation={navigation} />

            <ScrollView style={styles.mainView} showsVerticalScrollIndicator={false}>
                <SpeechCard />
                <SpeechCard />
                <SpeechCard />
            </ScrollView>
        </GradientView>
    );
}

const styles = StyleSheet.create({
    mainView: {
        flex: 1,
        marginTop: 10,
    },
});

export default SpeechHistoryScreen;