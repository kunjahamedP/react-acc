'use client';
import { gql } from '@apollo/client';
import { useStorefrontQuery } from 'hooks/useStorefrontQuery';
import { Fragment } from 'react';
import { PaginationOptions } from 'utils/constants';
import OrderHistory from './OrderHistory';

export default function B2COrderHistory() {
  const { data, loading, error } = useStorefrontQuery(GET_ORDERS, {
    variables: {
      first: PaginationOptions.OrderSize,
      after: '0',
    },
  });
  const orders = data?.me?.orders;

  if (loading || error) return <Fragment></Fragment>;
  return <OrderHistory {...orders} />;
}

const GET_ORDERS = gql`
  query GetOrders($first: Int, $after: String) {
    me {
      person {
        id
      }
      orders(first: $first, after: $after) {
        ...Order
      }
    }
  }
`;
