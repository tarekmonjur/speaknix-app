import { StackScreenProps } from '@react-navigation/stack';
import React, { useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import GradientView from '../../components/common/GradientView';
import Header from '../../components/common/Header';
import LoadMore from '../../components/common/LoadMore';
import Loading from '../../components/common/Loading';
import SpeechCard from '../../components/widgets/SpeechCard';
import { useGetSpeechHistoryQuery } from '../../store';
import { IQueryParams, RootStackParamList } from '../../types';

interface SpeechHistoryScreenProp extends StackScreenProps<RootStackParamList, 'SpeechHistory'> {}

const SpeechHistoryScreen = ({ navigation }: SpeechHistoryScreenProp): React.ReactElement => {
  const [queryParams, setQueryParams] = useState<IQueryParams>({ page: 1, refetch: false });
  const { data, isLoading, refetch } = useGetSpeechHistoryQuery(queryParams);
  const pausePreviousPlaying = useRef<() => void>();

  const handlePlayStart = (handlePause: any) => {
    if (pausePreviousPlaying.current) {
      pausePreviousPlaying.current();
    }
    pausePreviousPlaying.current = handlePause;
  };

  return (
    <GradientView>
      {isLoading && <Loading />}
      <Header title="Speech History" variant="stack" navigation={navigation} />

      <ScrollView style={styles.mainView} showsVerticalScrollIndicator={false}>
        {(data?.data?.history ?? []).length ? (
          <>
            {(data?.data?.history ?? []).map((item: any, index: number) => (
              <SpeechCard
                key={'speech' + index + item?.history_item_id}
                item={item}
                onPlayStart={handlePlayStart}
                onDeleted={() => refetch()}
              />
            ))}
            {data?.pagination && !data?.pagination?.is_last && (
              <LoadMore
                isLoading={isLoading}
                onPress={() => {
                  setQueryParams((prevParams: IQueryParams) => ({
                    ...prevParams,
                    page: prevParams?.page + 1,
                  }));
                }}
              />
            )}
          </>
        ) : (
          <View style={styles.titleBody}>
            <Text style={styles.titleText}>
              {!isLoading ? 'No speech found.' : 'Loading voice speech data...'}
            </Text>
          </View>
        )}
      </ScrollView>
    </GradientView>
  );
};

const styles = StyleSheet.create({
  mainView: {
    flex: 1,
    marginTop: 10,
  },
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
});

export default SpeechHistoryScreen;
