import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { PRIMARY_COLOR, PRIMARY_BTN_COLOR, SECONDARY_COLOR } from '../components/colors';
import { UserVoiceIcon } from '../components/icons';

const AddVoiceScreen = (): React.JSX.Element => {
    return (
        <View style={styles.mainView}>
            <Text style={[styles.textWhite, styles.title]}>Type of Voice to Create</Text>
            
            <TouchableOpacity style={styles.genVoiceView}>
                <View style={styles.genVoiceFlexView}>
                    <UserVoiceIcon />
                    
                    <Text style={styles.genVoiceTitleText}>Voice Design</Text>
                </View>
                
                <Text style={styles.genVoiceContentText}>Design entirely new voices by adjusting their parameters. Every voice you create is randomly.</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={[styles.genVoiceView, styles.secondaryBg]}>
                <View style={styles.genVoiceFlexView}>
                    <UserVoiceIcon />

                    <Text style={styles.genVoiceTitleText}>Voice Design</Text>
                </View>

                <Text style={styles.genVoiceContentText}>Design entirely new voices by adjusting their parameters. Every voice you create is randomly.</Text>
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    mainView: {
        flex: 1,
        paddingTop: 60,
        padding: 10,
        backgroundColor: PRIMARY_COLOR,
    },
    textWhite: {
        color: 'white'
    },
    title: {
        fontSize: 26,
        fontWeight: 'bold',
        textAlign: 'center',
        marginBottom: 10,
    },
    genVoiceView: {
        flexDirection: 'column',
        justifyContent: 'space-between',
        marginTop: 8,
        marginBottom: 8,
        backgroundColor: PRIMARY_BTN_COLOR,
        padding: 10,
        borderRadius: 10,
    },
    genVoiceFlexView: {
        flexDirection: 'row',
        gap: 15,
        padding: 10,
    },
    genVoiceTitleText: {
        fontSize: 20,
        fontWeight: 'bold',
        color: 'white'
    },
    genVoiceContentText: {
        fontSize: 14,
        color: 'white',
        fontWeight: 300,
        padding: 10,
    },
    secondaryBg: {
        backgroundColor: SECONDARY_COLOR,    
    },
});

export default AddVoiceScreen;