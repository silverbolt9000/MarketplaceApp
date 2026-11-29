import React from 'react';
import { Chip } from 'react-native-paper';
import { ORDER_STATUS_COLOR, ORDER_STATUS_LABEL, OrderStatus } from '../models/Order';

export default function OrderStatusChip({ status }: { status: OrderStatus }) {
    return (
        <Chip
            compact
            style={{ backgroundColor: ORDER_STATUS_COLOR[status] }}
            textStyle={{ color: '#fff', fontSize: 12 }}
        >
            {ORDER_STATUS_LABEL[status]}
        </Chip>
    );
}
