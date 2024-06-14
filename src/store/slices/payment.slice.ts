import { createApi } from '@reduxjs/toolkit/query/react';
import { AlertNotification, AlertType, AlertVarient } from '../../components/common';
import { IApiResponse, ITransformResponse, IUnSafeObject } from '../../types';
import { axiosBaseQuery } from '../api';

export const PaymentSlice = createApi({
  reducerPath: 'paymentSlice',
  baseQuery: axiosBaseQuery({
    baseUrl: '',
  }),
  tagTypes: ['Payment', 'Subscription', 'Products'],
  endpoints(build) {
    return {
      getSubscriptionDetails: build.query<IUnSafeObject<any>, void>({
        query: () => {
          return {
            url: '/payment/subscription-details',
            method: 'get',
            extraConfig: {
              responseType: 'json',
            },
          };
        },
        keepUnusedDataFor: 10,
        transformResponse: async (response: ITransformResponse, _meta, _arg) => {
          const { data } = response?.result as IApiResponse;
          return (data ?? {}) as IUnSafeObject<any>;
        },
        providesTags: ['Subscription'],
      }),

      getProducts: build.query<IUnSafeObject<any>, void>({
        query: () => {
          return {
            url: '/products/',
            method: 'get',
            extraConfig: {
              responseType: 'json',
            },
          };
        },
        keepUnusedDataFor: 60,
        transformResponse: async (response: ITransformResponse, _meta, _arg) => {
          const { data } = response?.result as IApiResponse;
          return (data ?? []) as IUnSafeObject<any>[];
        },
        providesTags: ['Products'],
        transformErrorResponse: (response: IApiResponse, _meta, _arg) => {
          AlertNotification({
            title: response.message,
            textBody: response.error,
            variant: AlertVarient.TOAST,
            type: AlertType.DANGER,
          });
          return response;
        },
      }),

      createSubscription: build.mutation({
        query: payload => {
          return {
            url: '/payment/create-subscription',
            method: 'post',
            data: payload,
            headers: {
              accept: 'application/json',
            },
          };
        },
        transformResponse: async (response: ITransformResponse, _meta, _arg) => {
          const { data } = response?.result as IApiResponse;
          AlertNotification({
            title: 'Subscription Created!',
            textBody: 'Created a invoice for subscription. please confirm payment.',
            variant: AlertVarient.TOAST,
            type: AlertType.SUCCESS,
          });
          console.log(data);
          return data as IUnSafeObject;
        },
        transformErrorResponse: (response: IApiResponse, _meta, _arg) => {
          console.log(response);
          AlertNotification({
            title: response.message,
            textBody: response.error,
            variant: AlertVarient.TOAST,
            type: AlertType.DANGER,
          });
          return response;
        },
        invalidatesTags: ['Subscription'],
      }),

      updateSubscription: build.mutation({
        query: payload => {
          return {
            url: '/payment/update-subscription',
            method: 'post',
            data: payload,
            headers: {
              accept: 'application/json',
            },
          };
        },
        transformResponse: async (response: ITransformResponse, _meta, _arg) => {
          const { data } = response?.result as IApiResponse;
          AlertNotification({
            title: 'Subscription Updated!',
            textBody: 'Your subscription has been successfully upgrade.',
            variant: AlertVarient.TOAST,
            type: AlertType.SUCCESS,
          });
          console.log(data);
          return data as IUnSafeObject;
        },
        transformErrorResponse: (response: IApiResponse, _meta, _arg) => {
          console.log(response);
          AlertNotification({
            title: response.message,
            textBody: response.error,
            variant: AlertVarient.TOAST,
            type: AlertType.DANGER,
          });
          return response;
        },
        invalidatesTags: ['Subscription'],
      }),

      cancelSubscription: build.mutation({
        query: payload => {
          return {
            url: '/payment/cancel-subscription',
            method: 'post',
            data: { ...payload, is_resume: false },
            headers: {
              accept: 'application/json',
            },
          };
        },
        transformResponse: async (response: ITransformResponse, _meta, _arg) => {
          const { data } = response?.result as IApiResponse;
          AlertNotification({
            title: 'Subscription Cancelled!',
            textBody: 'Your subscription has been successfully cancelled.',
            variant: AlertVarient.TOAST,
            type: AlertType.SUCCESS,
          });
          console.log(data);
          return data as IUnSafeObject;
        },
        transformErrorResponse: (response: IApiResponse, _meta, _arg) => {
          console.log(response);
          AlertNotification({
            title: response.message,
            textBody: response.error,
            variant: AlertVarient.TOAST,
            type: AlertType.DANGER,
          });
          return response;
        },
      }),
      invalidatesTags: ['Subscription'],
    };
  },
});

export const {
  useGetSubscriptionDetailsQuery,
  useGetProductsQuery,
  useCreateSubscriptionMutation,
  useUpdateSubscriptionMutation,
  useCancelSubscriptionMutation,
} = PaymentSlice;
