import { StackScreenProps } from '@react-navigation/stack';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import GradientView from '../../components/common/GradientView';
import Header from '../../components/common/Header';
import LoadMore from '../../components/common/LoadMore';
import Loading from '../../components/common/Loading';
import SpeechCard from '../../components/widgets/SpeechCard';
import { useGetSpeechHistoryQuery } from '../../store';
import { RootStackParamList } from '../../types';

interface SpeechHistoryScreenProp extends StackScreenProps<RootStackParamList, 'SpeechHistory'> {}

const SpeechHistoryScreen = ({ navigation }: SpeechHistoryScreenProp): React.ReactElement => {
  const [page, setPage] = useState<number>(1);
  const { data, isLoading } = useGetSpeechHistoryQuery(page ?? 1);
  console.log(data);

  return (
    <GradientView>
      {isLoading && <Loading />}
      <Header title="Speech History" variant="stack" navigation={navigation} />

      <ScrollView style={styles.mainView} showsVerticalScrollIndicator={false}>
        {(data?.data?.history ?? []).length ? (
          <>
            {(data?.data?.history ?? []).map(item => (
              <SpeechCard item={item} />
            ))}
            {!data?.pagination?.is_last && (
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
