import { createApi } from '@reduxjs/toolkit/query/react';
import { IApiResponse, ITransformResponse, IUnSafeObject } from '../../types';
import { axiosBaseQuery } from '../api';

export const PaymentSlice = createApi({
  reducerPath: 'paymentSlice',
  baseQuery: axiosBaseQuery({
    baseUrl: '',
  }),
  // refetchOnMountOrArgChange: true,
  // refetchOnFocus: true,
  tagTypes: ['Payment', 'Subscription'],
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
        keepUnusedDataFor: 5,
        transformResponse: async (response: ITransformResponse, _meta, _arg) => {
          const { data } = response?.result as IApiResponse;
          return (data ?? {}) as IUnSafeObject<any>;
        },
        // forceRefetch({ currentArg, previousArg }) {
        //   return currentArg !== previousArg;
        // },
        providesTags: ['Subscription'],
      }),
    };
  },
});

export const { useGetSubscriptionDetailsQuery } = PaymentSlice;
