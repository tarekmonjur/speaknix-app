import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SECONDARY_BG_COLOR } from '../../types';
import { MusicIcon, FileUploadIcon } from '../icons';

interface UploadAreaProp {
    variant?: String;
};

const UploadArea = ({ variant }: UploadAreaProp): React.JSX.Element => {
    switch (variant?.toUpperCase()) {
        case "AUDIO":
            return (
                <View style={styles.mainView}>
                    <MusicIcon />
                    <Text style={styles.uploadMainText}>Upload audio file, up to 30 MB</Text>
                    <Text style={styles.uploadMainText}>or</Text>

                    <TouchableOpacity>
                        <Text style={styles.recordAudioText}>Record audio</Text>
                    </TouchableOpacity>
                </View>
            );

        default:
            return (
                <View style={styles.mainView}>
                    <FileUploadIcon />
                    <Text style={[styles.uploadMainText, styles.textWhite]}>Drag and drop or click to upload a file</Text>
                    <Text style={styles.uploadMainText}>pdf/txt/doc file</Text>
                </View>
            );
    }
};

const styles = StyleSheet.create({
    mainView: {
        flex: 1,
        height: 170,
        width: '100%',
        borderColor: SECONDARY_BG_COLOR,
        borderWidth: 1,
        borderRadius: 10,
        borderStyle: 'dotted',
        justifyContent: 'center',
        alignItems: 'center'
    },
    uploadMainText: {
        color: '#939393',
        marginTop: 10,
    },
    recordAudioText: {
        color: SECONDARY_BG_COLOR,
        marginTop: 10,
    },
    textWhite: {
        color: '#fff',
    },
});

export default UploadArea;