import React from 'react';
import { View, StyleSheet } from 'react-native';
import GradientView from '../../components/common/GradientView';
import { StackScreenProps } from '@react-navigation/stack';
import { RootStackParamList } from '../../types';
import Header from '../../components/common/Header';
import Button from '../../components/widgets/Button';

interface VoiceLabAddScreenProp extends StackScreenProps<RootStackParamList, 'VoiceLabAdd'> { };

const VoiceLabAddScreen: React.FC<VoiceLabAddScreenProp> = ({ navigation }): React.JSX.Element => {
    return (
        <GradientView>
            <Header title="Generated Voice" variant='stack' navigation={navigation} />

            <View style={styles.mainView}>
                <Button title="Add Voice" variant='add' onPress={() => navigation.navigate('GenerateVoice')} />
            </View>
        </GradientView>
    );
};


const styles = StyleSheet.create({
    mainView: {
        flex: 1,
    },
});

export default VoiceLabAddScreen;