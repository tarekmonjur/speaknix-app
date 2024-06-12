import { StackScreenProps } from '@react-navigation/stack';
import React, { useState } from 'react';
import { Image, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import GradientView from '../../components/common/GradientView';
import Loading from '../../components/common/Loading';
import { CrossBgIcon } from '../../components/icons';
import PackageCard from '../../components/stacks/PackageCard';
import {
  useCreateSubscriptionMutation,
  useGetProductsQuery,
  useGetSubscriptionDetailsQuery,
} from '../../store';
import { RootStackParamList } from '../../types';
import StripePaymentSheet from './StripePaymentSheet';

interface PackageScreenProp extends StackScreenProps<RootStackParamList, 'Package'> {}

const PackageScreen: React.FC<PackageScreenProp> = ({ navigation }): React.JSX.Element => {
  const [subProduct, setSubProduct] = useState<any>(null);
  const { data, isLoading } = useGetProductsQuery();
  const { data: subscription, isLoading: subLoading } = useGetSubscriptionDetailsQuery();
  const [createSubscription, subscriptionResult] = useCreateSubscriptionMutation();
  console.log('product', data);
  console.log('subscription', subscription);
  console.log('subscriptionResult', subscriptionResult);

  const handlePressSubscription = async (product: Record<string, any>, action: string) => {
    if (action === 'upgrade') {
      await createSubscription({ product_id: product.id });
    } else if (action === 'downgrade') {

    } else if (action === 'cancel') {

    }
    
    setSubProduct(product);
  };

  return (
    <GradientView customStyles={styles.customView}>
      {(isLoading || subLoading || subscriptionResult.isLoading) && <Loading />}

      <View>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.crossIcon}>
          <CrossBgIcon />
        </TouchableOpacity>

        <Image style={{ width: '100%', height: 100 }} source={require('../../../assets/bg2.png')} />
        <Image style={{ width: '100%', height: 100 }} source={require('../../../assets/bg2.png')} />
        <Image style={{ width: '100%', height: 200 }} source={require('../../../assets/bg1.png')} />
      </View>

      {!subscriptionResult?.isSuccess && (
        <ScrollView
          style={styles.container}
          horizontal={true}
          showsHorizontalScrollIndicator={false}>
          {(data?.products ?? []).map((product: any, index: number) => (
            <PackageCard
              key={'product' + index + product?.id}
              product={product ?? {}}
              subscription={subscription ?? {}}
              onPress={handlePressSubscription}
            />
          ))}
        </ScrollView>
      )}

      {subscriptionResult?.isSuccess && (
        <StripePaymentSheet
          clientSecret={subscriptionResult?.data?.latest_invoice.payment_intent.client_secret}
          product={subProduct}
          subscription={subscriptionResult?.data}
        />
      )}
    </GradientView>
  );
};

const styles = StyleSheet.create({
  customView: {
    padding: 0,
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
