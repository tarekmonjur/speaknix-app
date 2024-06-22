import { PaymentSheetError, useStripe } from '@stripe/stripe-react-native';
import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AlertNotification, AlertType, AlertVarient } from '../../components/common';
import Button from '../../components/widgets/Button';
import { SECONDARY_DARK_BG_COLOR } from '../../types';
import { PRODUCT_PRICE_DIVIDER } from '../../utils';
import { merchantDisplayName } from './../../../app.json';

export default function StripePaymentSheet({
  navigation,
  clientSecret,
  subscription,
  product,
}: any) {
  const latestInvoice = subscription?.latest_invoice;
  const lineProduct = latestInvoice?.lines?.data[0];
  const { initPaymentSheet, presentPaymentSheet } = useStripe();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const initializePaymentSheet = async () => {
      setLoading(true);
      const { error } = await initPaymentSheet({
        paymentIntentClientSecret: clientSecret,
        returnURL: 'speaknixapp://payment-sheet',
        allowsDelayedPaymentMethods: false,
        merchantDisplayName: merchantDisplayName,
      });
      if (error) {
        AlertNotification({
          title: error?.code,
          textBody: error?.message,
          variant: AlertVarient.TOAST,
          type: AlertType.DANGER,
        });
      }
      setLoading(false);
    };

    initializePaymentSheet();
  }, [clientSecret, initPaymentSheet]);

  return (
    <View style={styles.planCard}>
      <Text style={[styles.planCardTitleText, styles.textWhite]}>{product?.name}</Text>
      <Text style={[styles.planCardContentText, styles.textWhite]}>{product?.description}</Text>

      <Text style={styles.blueText}>Customer Details</Text>
      <Text style={[styles.textWhite, styles.planCardText]}>
        Cutomer Name: {latestInvoice?.customer_name}
      </Text>
      <Text style={[styles.textWhite, styles.planCardText]}>
        Cutomer Email: {latestInvoice?.customer_email}
      </Text>

      <Text style={styles.blueText}>Subscription Details</Text>
      <Text style={[styles.planCardText, styles.textWhite]}>{lineProduct?.description}</Text>
      <Text style={[styles.planCardText, styles.textWhite]}>
        Price: {product?.default_price?.unit_amount / PRODUCT_PRICE_DIVIDER} (
        {product?.default_price?.currency})
      </Text>
      <Text style={[styles.planCardText, styles.textWhite]}>
        Duration: {product?.default_price?.recurring?.interval}
      </Text>
      <Text style={[styles.planCardText, styles.textWhite]}>
        Period Start: {new Date(subscription?.current_period_start * 1000).toLocaleDateString()}
      </Text>
      <Text style={[styles.planCardText, styles.textWhite]}>
        Period End: {new Date(subscription?.current_period_end * 1000).toLocaleDateString()}
      </Text>

      <Button
        title="Subscribe"
        disabled={loading}
        onPress={async () => {
          const { error } = await presentPaymentSheet();
          if (error) {
            if (error.code === PaymentSheetError.Failed) {
              // Handle failed
              AlertNotification({
                title: error?.code,
                textBody: error?.message,
                variant: AlertVarient.TOAST,
                type: AlertType.DANGER,
              });
            } else if (error.code === PaymentSheetError.Canceled) {
              // Handle canceled
              AlertNotification({
                title: error?.code,
                textBody: error?.message,
                variant: AlertVarient.TOAST,
                type: AlertType.WARNING,
              });
            }
          } else {
            // Payment succeeded
            AlertNotification({
              title: 'Subscription Success!!',
              textBody: 'Your subscription plan will be active very soon.',
              variant: AlertVarient.TOAST,
              type: AlertType.SUCCESS,
            });
            navigation.navigate('Profile');
          }
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  planCard: {
    backgroundColor: SECONDARY_DARK_BG_COLOR,
    padding: 10,
    paddingTop: 20,
    paddingLeft: 15,
    paddingRight: 15,
    height: 'auto',
    margin: 10,
    borderRadius: 10,
  },
  planCardTitleText: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  planCardContentText: {
    fontSize: 13,
    marginBottom: 10,
  },
  blueText: {
    color: '#6B83EF',
    fontSize: 14,
    marginTop: 10,
    marginBottom: 10,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  textWhite: {
    color: 'white',
  },
  planCardText: {
    fontSize: 12,
    textAlign: 'center',
    marginBottom: 10,
  },
});
