import { StackScreenProps } from '@react-navigation/stack';
import React, { useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import GradientView from '../../components/common/GradientView';
import Header from '../../components/common/Header';
import LoadMore from '../../components/common/LoadMore';
import Loading from '../../components/common/Loading';
import VoiceLibraryCard from '../../components/common/VoiceLibraryCard';
import { useGetVoiceLibraryQuery } from '../../store';
import { RootStackParamList } from '../../types';

interface VoiceLibraryScreenProp extends StackScreenProps<RootStackParamList, 'VoiceLibrary'> {}

const VoiceLibraryScreen: React.FC<VoiceLibraryScreenProp> = ({
  navigation,
}): React.JSX.Element => {
  const [page, setPage] = useState<number>(1);
  const { data, isLoading, error, reset } = useGetVoiceLibraryQuery(page ?? 1);
  console.log(isLoading, error, data);
  const pausePreviousPlaying = useRef<() => void>();

  const handlePlayStart = (handlePause: any) => {
    if (pausePreviousPlaying.current) {
      pausePreviousPlaying.current();
    }
    pausePreviousPlaying.current = handlePause;
  };

  const handleAddVoice = (item: any) => {
    const voice: any = {
      ...item,
      name: item?.descriptive,
      description: item?.description,
      labels: {
        age: item?.age,
        gender: item?.gender,
        accent: item?.accent,
      },
    };
    navigation.navigate('GenerateVoice', { ...voice, action: 'add' });
  };

  useEffect(() => {
    if (error?.message === 'ECONNABORTED') {
      reset();
    }
  }, [error?.message]);

  // RENDERING THE VOICE LIBRARY CARDS ITEMS..
  const renderVoiceLibraryCards = (voiceLibraryData: any[]) => {
    return voiceLibraryData.map((item, index) => (
      <VoiceLibraryCard
        key={'library' + index + item?.voice_id}
        title={item.category}
        age={item.age}
        gender={item.gender}
        userName={item.name}
        voiceCount={item.cloned_by_count}
        region={item.accent}
        previewLink={item?.preview_url}
        onPlayStart={handlePlayStart}
        onPressButton={() => handleAddVoice(item)}
      />
    ));
  };

  return (
    <GradientView>
      <Header title="Voice Library" variant="stack" navigation={navigation} />
      {isLoading && <Loading bgColor="" />}
      <ScrollView style={{ marginTop: 10 }} showsVerticalScrollIndicator={false}>
        <View style={styles.mainContainer}>
          {(data?.voices ?? []).length ? (
            <>
              {renderVoiceLibraryCards(data?.voices)}
              {data?.has_more && (
                <LoadMore
                  isLoading={isLoading}
                  onPress={() => {
                    setPage(prevPage => prevPage + 1);
                  }}
                />
              )}
            </>
          ) : (
            <View style={styles.titleBody}>
              <Text style={styles.titleText}>
                {!isLoading ? 'No voices found.' : 'Loading voice library data...'}
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </GradientView>
  );
};

const styles = StyleSheet.create({
  titleBody: {
    flex: 1,
    height: 400,
    justifyContent: 'center',
    alignItems: 'center',
    alignContent: 'center',
  },
  titleText: {
    color: 'white',
    fontSize: 26,
    textAlign: 'center',
  },
  mainContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
});

export default VoiceLibraryScreen;
