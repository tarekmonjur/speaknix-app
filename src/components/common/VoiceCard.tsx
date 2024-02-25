import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { VoiceCircleIcon, DeleteIcon, ExpandIcon, AudioPlayIcon, CopyIcon } from '../icons';
import { LINK_COLOR, PRIMARY_TAG_COLOR, SECONDARY_TAG_COLOR, THIRD_TAG_COLOR } from '../../types';

interface VoiceCardProp {
    title: String;
    variant?: String;
    voiceName?: String;
    voiceQuality?: String;
    date?: String;
    onPress?: () => void;
    age?: String;
    accent?: String;
    gender?: String;
    voiceId?: Number;
    onEditPress?: () => void;
    onUsePress?: () => void;
    onDeletePress?: () => void;
};

const VoiceCard = ({
    title,
    variant,
    voiceName,
    voiceQuality,
    date,
    onPress,
    age,
    accent,
    gender,
    voiceId,
    onEditPress,
    onDeletePress,
    onUsePress,
}: VoiceCardProp): React.ReactElement => {
    switch (variant?.toUpperCase()) {
        case "VOICE":
            return (
                <TouchableOpacity style={styles.genVoiceView} onPress={onPress}>
                    <View style={styles.genVoiceMainIcon}>
                        <VoiceCircleIcon />

                        <View style={styles.genVoiceTitleWrapper}>
                            <Text style={[styles.textWhite, styles.genVoiceTitleMainText]}>{title}</Text>
                            <Text style={[styles.textWhite, styles.genVoiceDateText]}>{voiceName} {" "} {date}</Text>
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
                </TouchableOpacity>
            );

        case "LAB":
        case "HISTORY":
            return (
                <View style={[styles.genVoiceView, styles.labVoiceView]}>
                    <View style={[styles.genVoiceMainIcon, styles.voiceHistory]}>
                        <VoiceCircleIcon />

                        <Text style={[styles.textWhite, styles.genVoiceTitleMainText, { marginLeft: -10, fontSize: 18 }]}>{title}</Text>
                        <Text style={[styles.textWhite, styles.genVoiceDateText]}>{"Randomly Generated"}</Text>

                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                            <Text style={[styles.textWhite]}>{`ID: ${voiceId}`}</Text>

                            <TouchableOpacity>
                                <CopyIcon />
                            </TouchableOpacity>
                        </View>
                    </View>

                    <View />

                    <View style={styles.labVoiceActionWrapper}>
                        <Text style={[styles.tagsText, { color: PRIMARY_TAG_COLOR }]}>{age}</Text>
                        <Text style={[styles.tagsText, { color: SECONDARY_TAG_COLOR }]}>{accent}</Text>
                        <Text style={[styles.tagsText, { color: THIRD_TAG_COLOR }]}>{gender}</Text>
                    </View>

                    <View style={[styles.labVoiceActionWrapper, { marginTop: 10 }]}>
                        <TouchableOpacity
                            style={styles.labVoiceActionBtns}
                            onPress={onUsePress}
                        >
                            <Text>Use</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.labVoiceActionBtns, { width: 60, backgroundColor: '#01D796' }]}
                            onPress={onEditPress}
                        >
                            <Text style={styles.textWhite}>Edit</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.labVoiceActionBtns, { width: 60, backgroundColor: '#E40000' }]}
                            onPress={onDeletePress}
                        >
                            <Text style={styles.textWhite}>Delete</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            );

        default:
            return (
                <TouchableOpacity style={styles.genVoiceView} onPress={onPress}>
                    <View style={styles.genVoiceMainIcon}>
                        <AudioPlayIcon />

                        <View style={styles.genVoiceTitleWrapper}>
                            <Text style={[styles.textWhite, styles.genVoiceTitleMainText]}>{title}</Text>
                            <Text style={[styles.textWhite, styles.genVoiceDateText]}>{voiceName} {" "} {voiceQuality} {" "} {date}</Text>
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
                </TouchableOpacity>
            );
    }
};

const styles = StyleSheet.create({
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
    genVoiceTitleMainText: {
        fontSize: 16
    },
    genVoiceDateText: {
        fontSize: 12,
        color: '#DDDDDD',
        marginTop: 3
    },

    labVoiceView: {
        flexDirection: 'column',
    },
    voiceHistory: {
        flexDirection: 'row',
        gap: 10,
        justifyContent: 'space-between',
        alignItems: 'center'
    },
    tagsText: {
        fontSize: 12,
    },
    labVoiceActionWrapper: {
        flexDirection: 'row',
        gap: 5,
        marginLeft: 40,
    },
    labVoiceActionBtns: {
        backgroundColor: 'white',
        width: 100,
        height: 30,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 5,
    },

});

export default VoiceCard;