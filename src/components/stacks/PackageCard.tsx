import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SECONDARY_DARK_BG_COLOR } from '../../types';
import { VoiceWaveSmallIcon } from '../icons';
import Button from '../widgets/Button';

interface PackageCardProp {
  product: Record<string, any>;
  subscription: Record<string, any>;
}

const PackageCard = ({ product, subscription }: PackageCardProp): React.JSX.Element => {
  console.log(product, subscription);
  const isPremiumProduct = product?.default_price?.unit_amount > 0 ? true : false;
  const isCurrentProduct = product?.id === subscription?.stripe_product_id;
  const isCurrentFreeProduct = subscription?.subscription_status === 'free' ? true : false;
  const buttonText = isCurrentProduct
    ? isCurrentFreeProduct
      ? 'Current Plan'
      : 'Cancel Plan'
    : isPremiumProduct
    ? isCurrentFreeProduct
      ? 'Get Started'
      : 'Upgrade Plan'
    : 'Start Free Trial';

  const disableFreePlan = isCurrentProduct && isCurrentFreeProduct;

  return (
    <View style={styles.planCard}>
      <Text style={[styles.planCardTitleText, styles.textWhite]}>{product?.name}</Text>
      <Text style={[styles.planCardContentText, styles.textWhite]}>{product?.description}</Text>

      <Text style={styles.blueText}>What's included</Text>

      {product?.features?.length &&
        product?.features.map((i: any, index) => {
          return (
            <View style={styles.planCardTipsWrapper} key={index}>
              <VoiceWaveSmallIcon />
              <Text style={[styles.planCardTipsText, styles.textWhite]}>{i?.name}</Text>
            </View>
          );
        })}

      <Text style={[styles.textWhite, styles.planCardTrialText]}>
        {product?.default_price?.recurring?.trial_period_days &&
          `Try ${product?.default_price?.recurring?.trial_period_days} days free, then `}
        {product?.default_price?.unit_amount}$/{product?.default_price?.recurring?.interval}
      </Text>

      <Button title={buttonText} disabled={disableFreePlan} />
    </View>
  );
};

const styles = StyleSheet.create({
  planCard: {
    backgroundColor: SECONDARY_DARK_BG_COLOR,
    padding: 10,
    paddingTop: 20,
    paddingLeft: 15,
    paddingRight: 15,
    height: 'auto',
    width: 300,
    margin: 10,
    borderRadius: 10,
  },
  planCardTitleText: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  planCardContentText: {
    fontSize: 12,
    marginBottom: 20,
  },
  blueText: {
    color: '#6B83EF',
    fontSize: 14,
    marginBottom: 5,
  },
  planCardTipsWrapper: {
    flexDirection: 'row',
    marginBottom: 6,
    alignItems: 'center',
    gap: 10,
  },
  planCardTipsText: {
    fontSize: 14,
    marginTop: 3,
  },
  textWhite: {
    color: 'white',
  },
  planCardTrialText: {
    fontSize: 12,
    fontWeight: '300',
    textAlign: 'center',
    marginTop: 20,
    marginBottom: 20,
  },
});

export default PackageCard;
