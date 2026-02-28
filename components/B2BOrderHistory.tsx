'use client';
import { gql } from '@apollo/client';
import OrderHistory from 'components/OrderHistory';
import { useStorefrontQuery } from 'hooks/useStorefrontQuery';
import { RoleOption } from 'models/option';
import { Fragment } from 'react';
import { PaginationOptions, RoleType } from 'utils/constants';

export default function B2BOrderHistory() {
  const { data, loading, error } = useStorefrontQuery(GET_ORDERS_ORGANIZATION, {
    variables: {
      first: PaginationOptions.OrderSize,
      after: '0',
    },
  });

  const orders = data?.me?.selectedOrganization?.organization.orders;
  const roleOperations = data?.me?.selectedOrganization?.roleOperations || [];

  if (!hasRoleType(roleOperations, RoleType.ReadOrder) || loading || error) {
    return <Fragment></Fragment>;
  }

  return (
    <OrderHistory
      {...orders}
      showOrganizationOrders={true}
      hasApproveOrder={hasRoleType(roleOperations, RoleType.ApproveOrder)}
      hasPlaceOrder={hasRoleType(roleOperations, RoleType.PlaceOrder)}
    />
  );
}

function hasRoleType(options: RoleOption[], roleType: string) {
  return options.some((item) => item.roleOperationId === roleType);
}

const GET_ORDERS_ORGANIZATION = gql`
  query GetOrders($first: Int, $after: String) {
    me {
      person {
        id
      }
      selectedOrganization {
        organization {
          id
          orders(first: $first, after: $after) {
            ...Order
          }
        }
        roleOperations {
          name
          roleOperationId
        }
      }
    }
  }
`;
