import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Dialog } from 'react-native-alert-notification';
import { SECONDARY_DARK_BG_COLOR } from '../../types';
import { PRODUCT_PRICE_DIVIDER, getSubscriptionAlertMessage } from '../../utils';
import { AlertNotification, AlertVarient } from '../common';
import { VoiceWaveSmallIcon } from '../icons';
import Button from '../widgets/Button';

interface PackageCardProp {
  product: Record<string, any>;
  subscription: Record<string, any>;
  onPress: (product: Record<string, any>, buttonAction: string) => void;
}

const PackageCard = ({ product, subscription, onPress }: PackageCardProp): React.JSX.Element => {
  const currentDate = new Date().toISOString().split('T')[0];
  const isPremiumProduct = product?.default_price?.unit_amount > 0 ? true : false;
  const isCurrentProduct = product?.id === subscription?.stripe_product_id;
  console.log(product?.id, subscription?.stripe_product_id);
  const isActiveStatus = subscription?.subscription_status === 'active';
  const isCurrentFreeStatus = subscription?.subscription_status === 'free';
  const isExpired =
    subscription?.next_character_reset && subscription?.next_character_reset < currentDate
      ? true
      : false;
  const isCanceled = isCurrentProduct && subscription?.cancel_at;
  const disableFreePlan = isCurrentProduct && isCurrentFreeStatus;
  let alertData = {} as Record<string, any>;

  console.log({ isPremiumProduct, isCurrentProduct, isCurrentFreeStatus });

  if (isCurrentProduct) {
    if (isPremiumProduct) {
      if (isExpired || !isActiveStatus) {
        alertData = getSubscriptionAlertMessage('expired', isActiveStatus);
      } else if (subscription?.cancel_at) {
        alertData = getSubscriptionAlertMessage('resume', isActiveStatus);
      } else {
        alertData = getSubscriptionAlertMessage('cancel', isActiveStatus);
      }
    } else {
      alertData = getSubscriptionAlertMessage('', isActiveStatus);
    }
  } else {
    if (isPremiumProduct) {
      if (isCurrentFreeStatus) {
        alertData = getSubscriptionAlertMessage('subscribe', isActiveStatus);
      } else if (product?.metadata?.character_limit > subscription?.character_limit) {
        alertData = getSubscriptionAlertMessage('upgrade', isActiveStatus);
      } else {
        alertData = getSubscriptionAlertMessage('downgrade', isActiveStatus);
      }
    } else {
      if (isActiveStatus || !isCurrentFreeStatus) {
        alertData = getSubscriptionAlertMessage('downgrade', isActiveStatus);
      } else {
        alertData = getSubscriptionAlertMessage('', isActiveStatus);
      }
    }
  }

  const handleButton = () => {
    AlertNotification({
      title: alertData?.alertTitle,
      textBody: alertData?.alertMessage,
      variant: AlertVarient.DIALOG,
      type: alertData?.alertType,
      button: alertData?.alertButton,
      onPress: () => {
        onPress(product, alertData?.buttonAction);
        Dialog.hide();
      },
    });
  };

  return (
    <View style={styles.planCard}>
      <Text style={[styles.planCardTitleText, styles.textWhite]}>{product?.name}</Text>
      <Text style={[styles.planCardContentText, styles.textWhite]}>{product?.description}</Text>

      {isCanceled && (
        <View style={{marginBottom: 20}}>
          <Text style={{ color: 'red', fontWeight: 'bold' }}>
            Subscription cancel at: {subscription?.cancel_at}
          </Text>
        </View>
      )}

      <Text style={styles.blueText}>What's included</Text>

      {product?.features?.length &&
        product?.features.map((i: any, index: any) => {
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
        {product?.default_price?.unit_amount / PRODUCT_PRICE_DIVIDER}$/
        {product?.default_price?.recurring?.interval}
      </Text>

      <Button
        title={alertData?.buttonText}
        disabled={disableFreePlan}
        customStyles={isCanceled ? { backgroundColor: '#eca41a' } : {}}
        onPress={() => handleButton()}
      />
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
