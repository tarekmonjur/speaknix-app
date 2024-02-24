import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import GradientView from '../components/common/GradientView';
import Header from '../components/common/Header';
import Button from '../components/widgets/Button';
import { SECONDARY_DARK_BG_COLOR, SECONDARY_BG_COLOR } from '../types';

const SpeechSynthesisScreen = (): React.JSX.Element => {
    return (
        <GradientView>
            <Header title="Speech Synthesis" />

            <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.synthensisSwitchersWrapper}>
                    <View style={{width: '48%', marginRight: 5}}>
                        <Button 
                            title='Text to Speech' 
                            customStyles={styles.customActiveButtonStyle} 
                        />
                    </View>
                    
                    <View style={{width: '48%', marginLeft: 5}}>
                        <Button 
                            title="Speech to speech" 
                            customStyles={[styles.customActiveButtonStyle, styles.disactiveButtonStyle]} 
                        />
                    </View>
                </View>
            </ScrollView>
        </GradientView>
    );
};

const styles = StyleSheet.create({
    synthensisSwitchersWrapper: {
        flexDirection: 'row',
        marginTop: 10,
    },
    customActiveButtonStyle: {
        height: 48,
        justifyContent: 'center',
    },
    disactiveButtonStyle: {
        backgroundColor: SECONDARY_DARK_BG_COLOR,
        justifyContent: 'center',
        borderColor: SECONDARY_BG_COLOR,
        borderWidth: 1,
    },
});

export default SpeechSynthesisScreen;