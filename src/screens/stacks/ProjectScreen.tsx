import React from 'react';
import { StyleSheet, ScrollView, Text, View } from 'react-native';
import GradientView from '../../components/common/GradientView';
import Header from '../../components/common/Header';
import Button from '../../components/widgets/Button';
import AudioCard from '../../components/widgets/AudioCard';
import AudioPlayer from '../../components/widgets/AudioPlayer';

const ProjectScreen = ({ navigation }: any): React.ReactElement => {
    const [isAudioPlaying, setAudioPlaying] = React.useState<Boolean>(false);

    return (
        <GradientView>
            <Header title="Projects" variant='stack' navigation={navigation} />

            <Button title="Add Project" variant='add' onPress={() => navigation.navigate('AddProject')} />

            <Text style={styles.projectTitleText}>Project List</Text>
            <ScrollView style={styles.mainView} showsVerticalScrollIndicator={false}>
                <AudioCard
                    title="Western Culture"
                    voiceName="Zara"
                    voiceQuality="Standard"
                    date="23-6-2024"
                    onPress={() => setAudioPlaying(!isAudioPlaying)}
                />

                <AudioCard
                    title="Bangladeshi Culture.."
                    voiceName="Zara"
                    voiceQuality="Standard"
                    date="23-6-2024"
                    onPress={() => setAudioPlaying(!isAudioPlaying)}
                />
            </ScrollView>

            <View style={{ marginBottom: 80 }}>
                {isAudioPlaying && <AudioPlayer />}
            </View>
        </GradientView>
    );
};

const styles = StyleSheet.create({
    mainView: {
        flex: 1,
        paddingLeft: 10,
    },
    projectTitleText: {
        color: '#fff',
        marginTop: 30,
        paddingLeft: 10,
        marginBottom: 5,
        fontSize: 16,
    },
});

export default ProjectScreen;