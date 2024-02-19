import React from 'react';
import { ScrollView, View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import GradientView from '../../components/common/GradientView';
import { BackButtonIcon } from '../../components/icons';
import { StackScreenProps } from '@react-navigation/stack';
import { RootStackParamList, LINK_COLOR } from '../../types';
import VoiceLibraryCard from '../../components/common/VoiceLibraryCard';

interface VoiceLibraryScreenProp extends StackScreenProps<RootStackParamList, 'VoiceLibrary'> { };

interface VoiceLibraryCardProps {
    id: number;
    title: string;
    age: string;
    gender: string;
    userName: string;
    voiceCount: number;
    region: string;
};

const dummyVoiceLibraryData: VoiceLibraryCardProps[] = [
    {
        id: 1,
        title: 'Hexa',
        age: 'Middle Aged',
        gender: 'Female',
        userName: 'Santos',
        voiceCount: 1420,
        region: 'British',
    },
    {
        id: 2,
        title: 'Alpha',
        age: 'Young',
        gender: 'Male',
        userName: 'John',
        voiceCount: 1200,
        region: 'American',
    },
    {
        id: 3,
        title: 'Beta',
        age: 'Old',
        gender: 'Female',
        userName: 'Alice',
        voiceCount: 1800,
        region: 'French',
    },
    {
        id: 4,
        title: 'Beta',
        age: 'Old',
        gender: 'Female',
        userName: 'Alice',
        voiceCount: 1800,
        region: 'French',
    },
    {
        id: 5,
        title: 'Theta',
        age: 'Grand',
        gender: 'Female',
        userName: 'Alice',
        voiceCount: 1800,
        region: 'French',
    },
    {
        id: 6,
        title: 'Delta',
        age: 'Child',
        gender: 'Female',
        userName: 'Alice',
        voiceCount: 1800,
        region: 'French',
    },
    {
        id: 7,
        title: 'iPhone',
        age: 'Child',
        gender: 'Male',
        userName: 'Alice',
        voiceCount: 1800,
        region: 'French',
    },
    {
        id: 8,
        title: 'Alien',
        age: 'Child',
        gender: 'Other',
        userName: 'Alice',
        voiceCount: 1800,
        region: 'French',
    },
    {
        id: 9,
        title: 'MacBook',
        age: 'Child',
        gender: 'Male',
        userName: 'Alice',
        voiceCount: 1800,
        region: 'French',
    },
];

const VoiceLibraryScreen: React.FC<VoiceLibraryScreenProp> = ({ navigation }): React.JSX.Element => {
    // RENDERING THE VOICE LIBRARY CARDS ITEMS..
    const renderVoiceLibraryCards = (data: VoiceLibraryCardProps[]) => {
        return data.map((voiceLibraryCardData) => (
            <VoiceLibraryCard
                key={voiceLibraryCardData.id}
                title={voiceLibraryCardData.title}
                age={voiceLibraryCardData.age}
                gender={voiceLibraryCardData.gender}
                userName={voiceLibraryCardData.userName}
                voiceCount={voiceLibraryCardData.voiceCount}
                region={voiceLibraryCardData.region}
            />
        ));
    };

    return (
        <GradientView>
            <TouchableOpacity onPress={() => navigation.goBack()}>
                <BackButtonIcon />
            </TouchableOpacity>

            <Text style={styles.titleText}>Voice Library</Text>

            <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.mainContainer}>
                    {dummyVoiceLibraryData?.length ? renderVoiceLibraryCards(dummyVoiceLibraryData) : <Text style={styles.titleText}>No voices found.</Text>}
                </View>
            </ScrollView>
        </GradientView>
    );
};


const styles = StyleSheet.create({
    titleText: {
        color: 'white',
        fontSize: 26,
        textAlign: 'center',
        marginBottom: 10,
    },
    mainContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    }
});

export default VoiceLibraryScreen;
