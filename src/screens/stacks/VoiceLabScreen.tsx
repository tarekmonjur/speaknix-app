import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import GradientView from '../../components/common/GradientView';
import { BackButtonIcon, AddVoiceRoundedIcon } from '../../components/icons';
import { StackScreenProps } from '@react-navigation/stack';
import { RootStackParamList } from '../../types';

interface VoiceLabAddScreenProp extends StackScreenProps<RootStackParamList, 'VoiceLabAdd'> { };

const VoiceLabAddScreen: React.FC<VoiceLabAddScreenProp> = ({ navigation }): React.JSX.Element => {
    return (
        <GradientView>
            <TouchableOpacity onPress={() => navigation.goBack()}>
                <BackButtonIcon />
            </TouchableOpacity>

            <View style={styles.mainView}>
                <Text style={[styles.title, styles.textWhite]}>Voice Lab</Text>

                <TouchableOpacity style={styles.addVoiceSection} onPress={() => navigation.navigate('GenerateVoice')}>
                    <Text style={[styles.textWhite]}>Add Voice</Text>
                    <AddVoiceRoundedIcon />
                </TouchableOpacity>
            </View>
        </GradientView>
    );
};


const styles = StyleSheet.create({
    mainView: {
        marginTop: 30,
    },
    title: {
        fontSize: 26,
        fontWeight: 'bold',
        textAlign: 'center',
    },
    textWhite: {
        color: 'white'
    },
    addVoiceSection: {
        backgroundColor: '#150E48',
        width: '100%',
        padding: 15,
        borderRadius: 10,
        shadowColor: 'black',
        shadowOpacity: 0.2,
        marginTop: 20,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center'
    },
});

export default VoiceLabAddScreen;