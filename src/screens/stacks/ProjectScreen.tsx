import React from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import GradientView from '../../components/common/GradientView';
import Header from '../../components/common/Header';
// import ProjectCard from '../../components/stacks/ProjectCard';
import Button from '../../components/widgets/Button';

const ProjectScreen = ({ navigation }: any): React.ReactElement => {
  const [isAudioPlaying, setAudioPlaying] = React.useState<Boolean>(false);

  return (
    <GradientView>
      <Header title="Projects" variant="stack" navigation={navigation} />

      <Button title="Add Project" variant="add" onPress={() => navigation.navigate('AddProject')} />

      <Text style={styles.projectTitleText}>Project List</Text>
      <ScrollView style={styles.mainView} showsVerticalScrollIndicator={false}>
        {/* <ProjectCard item={{}} />

        <ProjectCard item={{}} /> */}
      </ScrollView>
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
