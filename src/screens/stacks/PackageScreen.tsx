import { StackScreenProps } from '@react-navigation/stack';
import React from 'react';
import { Image, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import GradientView from '../../components/common/GradientView';
import Loading from '../../components/common/Loading';
import { CrossBgIcon } from '../../components/icons';
import PackageCard from '../../components/stacks/PackageCard';
import { useGetProductsQuery, useGetSubscriptionDetailsQuery } from '../../store';
import { RootStackParamList } from '../../types';

interface PackageScreenProp extends StackScreenProps<RootStackParamList, 'Package'> {}

const PackageScreen: React.FC<PackageScreenProp> = ({ navigation }): React.JSX.Element => {
  const { data, isLoading } = useGetProductsQuery();
  const { data: subscription, isLoading: subLoading } = useGetSubscriptionDetailsQuery();

  return (
    <GradientView customStyles={styles.customView}>
      {(isLoading || subLoading) && <Loading />}
      <ScrollView showsVerticalScrollIndicator={false}>
        <View>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.crossIcon}>
            <CrossBgIcon />
          </TouchableOpacity>

          <Image
            style={{ width: '100%', height: 100 }}
            source={require('../../../assets/bg2.png')}
          />
          <Image
            style={{ width: '100%', height: 100 }}
            source={require('../../../assets/bg2.png')}
          />
          <Image
            style={{ width: '100%', height: 200 }}
            source={require('../../../assets/bg1.png')}
          />
        </View>

        <ScrollView
          style={styles.container}
          horizontal={true}
          showsHorizontalScrollIndicator={false}>
          {(data?.products ?? []).map((product: any, index: number) => (
            <PackageCard
              key={'product' + index + product?.id}
              product={product ?? {}}
              subscription={subscription ?? {}}
            />
          ))}
        </ScrollView>
      </ScrollView>
    </GradientView>
  );
};

const styles = StyleSheet.create({
  customView: {
    padding: 10,
    paddingTop: 0,
    marginTop: -80,
  },
  crossIcon: {
    position: 'absolute',
    top: 150,
    right: 15,
    zIndex: 9999,
  },
  container: {
    flex: 1,
  },
});

export default PackageScreen;
