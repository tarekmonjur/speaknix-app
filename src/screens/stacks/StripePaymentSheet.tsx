import { PaymentSheetError, useStripe } from '@stripe/stripe-react-native';
import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Button from '../../components/widgets/Button';
import { SECONDARY_DARK_BG_COLOR } from '../../types';
import { PRODUCT_PRICE_DIVIDER } from '../../utils';
import { merchantDisplayName } from './../../../app.json';

const mockData = {
  id: 'sub_1PPQNDFqYgy6iPmsgyOSuEY9',
  object: 'subscription',
  application: null,
  application_fee_percent: null,
  automatic_tax: {
    enabled: false,
    liability: null,
  },
  billing_cycle_anchor: 1717857363,
  billing_cycle_anchor_config: null,
  billing_thresholds: null,
  cancel_at: null,
  cancel_at_period_end: false,
  canceled_at: null,
  cancellation_details: {
    comment: null,
    feedback: null,
    reason: null,
  },
  collection_method: 'charge_automatically',
  created: 1717857363,
  currency: 'usd',
  current_period_end: 1720449363,
  current_period_start: 1717857363,
  customer: 'cus_Q6E1NqtXbp4dxn',
  days_until_due: null,
  default_payment_method: null,
  default_source: null,
  default_tax_rates: [],
  description: null,
  discount: null,
  discounts: [],
  ended_at: null,
  invoice_settings: {
    account_tax_ids: null,
    issuer: {
      type: 'self',
    },
  },
  items: {
    object: 'list',
    data: [
      {
        id: 'si_QFwFrpWA1t2L9l',
        object: 'subscription_item',
        billing_thresholds: null,
        created: 1717857363,
        discounts: [],
        metadata: {},
        plan: {
          id: 'price_1O6ivRFqYgy6iPmstaiAdZN5',
          object: 'plan',
          active: true,
          aggregate_usage: null,
          amount: 500,
          amount_decimal: '500',
          billing_scheme: 'per_unit',
          created: 1698624109,
          currency: 'usd',
          interval: 'month',
          interval_count: 1,
          livemode: false,
          metadata: {},
          meter: null,
          nickname: null,
          product: 'prod_OSSA84iREgvDOT',
          tiers_mode: null,
          transform_usage: null,
          trial_period_days: null,
          usage_type: 'licensed',
        },
        price: {
          id: 'price_1O6ivRFqYgy6iPmstaiAdZN5',
          object: 'price',
          active: true,
          billing_scheme: 'per_unit',
          created: 1698624109,
          currency: 'usd',
          custom_unit_amount: null,
          livemode: false,
          lookup_key: null,
          metadata: {},
          nickname: null,
          product: 'prod_OSSA84iREgvDOT',
          recurring: {
            aggregate_usage: null,
            interval: 'month',
            interval_count: 1,
            meter: null,
            trial_period_days: null,
            usage_type: 'licensed',
          },
          tax_behavior: 'unspecified',
          tiers_mode: null,
          transform_quantity: null,
          type: 'recurring',
          unit_amount: 500,
          unit_amount_decimal: '500',
        },
        quantity: 1,
        subscription: 'sub_1PPQNDFqYgy6iPmsgyOSuEY9',
        tax_rates: [],
      },
    ],
    has_more: false,
    total_count: 1,
    url: '/v1/subscription_items?subscription=sub_1PPQNDFqYgy6iPmsgyOSuEY9',
  },
  latest_invoice: {
    id: 'in_1PPQNDFqYgy6iPms7XmrVZfE',
    object: 'invoice',
    account_country: 'GB',
    account_name: 'Speaknix',
    account_tax_ids: null,
    amount_due: 500,
    amount_paid: 0,
    amount_remaining: 500,
    amount_shipping: 0,
    application: null,
    application_fee_amount: null,
    attempt_count: 0,
    attempted: false,
    auto_advance: false,
    automatic_tax: {
      enabled: false,
      liability: null,
      status: null,
    },
    billing_reason: 'subscription_create',
    charge: null,
    collection_method: 'charge_automatically',
    created: 1717857363,
    currency: 'usd',
    custom_fields: null,
    customer: 'cus_Q6E1NqtXbp4dxn',
    customer_address: null,
    customer_email: 'tarekmonjur@gmail.com',
    customer_name: 'tarekmonjur',
    customer_phone: null,
    customer_shipping: null,
    customer_tax_exempt: 'none',
    customer_tax_ids: [],
    default_payment_method: null,
    default_source: null,
    default_tax_rates: [],
    description: null,
    discount: null,
    discounts: [],
    due_date: null,
    effective_at: 1717857363,
    ending_balance: 0,
    footer: null,
    from_invoice: null,
    hosted_invoice_url:
      'https://invoice.stripe.com/i/acct_1NcA0xFqYgy6iPms/test_YWNjdF8xTmNBMHhGcVlneTZpUG1zLF9RRndGRWgyZFVxamxsQ3VJRHROWnpKa1BQcm9xVjhBLDEwODM5ODE2NA0200wcxbLE6z?s=ap',
    invoice_pdf:
      'https://pay.stripe.com/invoice/acct_1NcA0xFqYgy6iPms/test_YWNjdF8xTmNBMHhGcVlneTZpUG1zLF9RRndGRWgyZFVxamxsQ3VJRHROWnpKa1BQcm9xVjhBLDEwODM5ODE2NA0200wcxbLE6z/pdf?s=ap',
    issuer: {
      type: 'self',
    },
    last_finalization_error: null,
    latest_revision: null,
    lines: {
      object: 'list',
      data: [
        {
          id: 'il_1PPQNDFqYgy6iPmsgGXtkfua',
          object: 'line_item',
          amount: 500,
          amount_excluding_tax: 500,
          currency: 'usd',
          description: '1 × Starter Pack (at $5.00 / month)',
          discount_amounts: [],
          discountable: true,
          discounts: [],
          invoice: 'in_1PPQNDFqYgy6iPms7XmrVZfE',
          livemode: false,
          metadata: {},
          period: {
            end: 1720449363,
            start: 1717857363,
          },
          plan: {
            id: 'price_1O6ivRFqYgy6iPmstaiAdZN5',
            object: 'plan',
            active: true,
            aggregate_usage: null,
            amount: 500,
            amount_decimal: '500',
            billing_scheme: 'per_unit',
            created: 1698624109,
            currency: 'usd',
            interval: 'month',
            interval_count: 1,
            livemode: false,
            metadata: {},
            meter: null,
            nickname: null,
            product: 'prod_OSSA84iREgvDOT',
            tiers_mode: null,
            transform_usage: null,
            trial_period_days: null,
            usage_type: 'licensed',
          },
          price: {
            id: 'price_1O6ivRFqYgy6iPmstaiAdZN5',
            object: 'price',
            active: true,
            billing_scheme: 'per_unit',
            created: 1698624109,
            currency: 'usd',
            custom_unit_amount: null,
            livemode: false,
            lookup_key: null,
            metadata: {},
            nickname: null,
            product: 'prod_OSSA84iREgvDOT',
            recurring: {
              aggregate_usage: null,
              interval: 'month',
              interval_count: 1,
              meter: null,
              trial_period_days: null,
              usage_type: 'licensed',
            },
            tax_behavior: 'unspecified',
            tiers_mode: null,
            transform_quantity: null,
            type: 'recurring',
            unit_amount: 500,
            unit_amount_decimal: '500',
          },
          proration: false,
          proration_details: {
            credited_items: null,
          },
          quantity: 1,
          subscription: 'sub_1PPQNDFqYgy6iPmsgyOSuEY9',
          subscription_item: 'si_QFwFrpWA1t2L9l',
          tax_amounts: [],
          tax_rates: [],
          type: 'subscription',
          unit_amount_excluding_tax: '500',
        },
      ],
      has_more: false,
      total_count: 1,
      url: '/v1/invoices/in_1PPQNDFqYgy6iPms7XmrVZfE/lines',
    },
    livemode: false,
    metadata: {},
    next_payment_attempt: null,
    number: '13B4F7CF-0050',
    on_behalf_of: null,
    paid: false,
    paid_out_of_band: false,
    payment_intent: {
      id: 'pi_3PPQNDFqYgy6iPms1th9ygih',
      object: 'payment_intent',
      amount: 500,
      amount_capturable: 0,
      amount_details: {
        tip: {},
      },
      amount_received: 0,
      application: null,
      application_fee_amount: null,
      automatic_payment_methods: null,
      canceled_at: null,
      cancellation_reason: null,
      capture_method: 'automatic',
      client_secret: 'pi_3PPQNDFqYgy6iPms1th9ygih_secret_u9Z3F68xjgYBwS4wkRxdXq8tw',
      confirmation_method: 'automatic',
      created: 1717857363,
      currency: 'usd',
      customer: 'cus_Q6E1NqtXbp4dxn',
      description: 'Subscription creation',
      invoice: 'in_1PPQNDFqYgy6iPms7XmrVZfE',
      last_payment_error: null,
      latest_charge: null,
      livemode: false,
      metadata: {},
      next_action: null,
      on_behalf_of: null,
      payment_method: null,
      payment_method_configuration_details: null,
      payment_method_options: {
        card: {
          installments: null,
          mandate_options: null,
          network: null,
          request_three_d_secure: 'automatic',
        },
        link: {
          persistent_token: null,
        },
        paypal: {
          preferred_locale: null,
          reference: null,
        },
        us_bank_account: {
          mandate_options: {},
          verification_method: 'automatic',
        },
      },
      payment_method_types: ['card', 'link', 'paypal', 'us_bank_account'],
      processing: null,
      receipt_email: null,
      review: null,
      setup_future_usage: 'off_session',
      shipping: null,
      source: null,
      statement_descriptor: null,
      statement_descriptor_suffix: null,
      status: 'requires_payment_method',
      transfer_data: null,
      transfer_group: null,
    },
    payment_settings: {
      default_mandate: null,
      payment_method_options: null,
      payment_method_types: null,
    },
    period_end: 1717857363,
    period_start: 1717857363,
    post_payment_credit_notes_amount: 0,
    pre_payment_credit_notes_amount: 0,
    quote: null,
    receipt_number: null,
    rendering: null,
    rendering_options: null,
    shipping_cost: null,
    shipping_details: null,
    starting_balance: 0,
    statement_descriptor: null,
    status: 'open',
    status_transitions: {
      finalized_at: 1717857363,
      marked_uncollectible_at: null,
      paid_at: null,
      voided_at: null,
    },
    subscription: 'sub_1PPQNDFqYgy6iPmsgyOSuEY9',
    subscription_details: {
      metadata: {},
    },
    subtotal: 500,
    subtotal_excluding_tax: 500,
    tax: null,
    test_clock: null,
    total: 500,
    total_discount_amounts: [],
    total_excluding_tax: 500,
    total_tax_amounts: [],
    transfer_data: null,
    webhooks_delivered_at: null,
  },
  livemode: false,
  metadata: {},
  next_pending_invoice_item_invoice: null,
  on_behalf_of: null,
  pause_collection: null,
  payment_settings: {
    payment_method_options: null,
    payment_method_types: null,
    save_default_payment_method: 'on_subscription',
  },
  pending_invoice_item_interval: null,
  pending_setup_intent: null,
  pending_update: null,
  plan: {
    id: 'price_1O6ivRFqYgy6iPmstaiAdZN5',
    object: 'plan',
    active: true,
    aggregate_usage: null,
    amount: 500,
    amount_decimal: '500',
    billing_scheme: 'per_unit',
    created: 1698624109,
    currency: 'usd',
    interval: 'month',
    interval_count: 1,
    livemode: false,
    metadata: {},
    meter: null,
    nickname: null,
    product: 'prod_OSSA84iREgvDOT',
    tiers_mode: null,
    transform_usage: null,
    trial_period_days: null,
    usage_type: 'licensed',
  },
  quantity: 1,
  schedule: null,
  start_date: 1717857363,
  status: 'incomplete',
  test_clock: null,
  transfer_data: null,
  trial_end: null,
  trial_settings: {
    end_behavior: {
      missing_payment_method: 'create_invoice',
    },
  },
  trial_start: null,
};

export default function StripePaymentSheet({ clientSecret, subscription, product }: any) {
  console.log(product);
  subscription = subscription || mockData;
  const latestInvoice = subscription?.latest_invoice || mockData?.latest_invoice;
  const lineProduct = latestInvoice?.lines?.data[0] || latestInvoice?.lines?.data[0];
  const { initPaymentSheet, presentPaymentSheet, confirmPayment } = useStripe();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    console.log({ clientSecret });
    const initializePaymentSheet = async () => {
      setLoading(true);
      const { error, paymentOption } = await initPaymentSheet({
        paymentIntentClientSecret: clientSecret,
        returnURL: 'speaknixapp://payment-sheet',
        allowsDelayedPaymentMethods: false,
        merchantDisplayName: merchantDisplayName,
      });
      console.log({ error, paymentOption });
      if (error) {
        console.error('error init payment sheet', error);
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
        onPress={async () => {
          const { error, paymentOption } = await presentPaymentSheet();
          console.log('subs====', { error, paymentOption });
          if (error) {
            if (error.code === PaymentSheetError.Failed) {
              // Handle failed
            } else if (error.code === PaymentSheetError.Canceled) {
              // Handle canceled
            }
          } else {
            // Payment succeeded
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
