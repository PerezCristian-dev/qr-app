import { EventEmitter } from 'node:events';

declare global {
  // eslint-disable-next-line no-var
  var __mesero_bus__: EventEmitter | undefined;
}

const bus =
  globalThis.__mesero_bus__ ??
  (globalThis.__mesero_bus__ = new EventEmitter().setMaxListeners(1000));

export interface OrderStatusEvent {
  type: 'status' | 'cancelled';
  orderId: string;
  tenantId: string;
  status: 'received' | 'preparing' | 'ready' | 'served' | 'cancelled';
  at: string;
}

export interface NewOrderEvent {
  type: 'new_order';
  tenantId: string;
  order: {
    id: string;
    shortCode: string;
    status: string;
    totalCents: number;
    receivedAt: string;
    preparingAt: null;
    readyAt: null;
    customerName: string | null;
    paymentMethod: string;
    tableNumber: string | null;
    tableLabel: string | null;
    items: Array<{
      id: string;
      nameSnapshot: string;
      qty: number;
      notes: string | null;
      modifiers: Array<{ nameEs: string }>;
      lineTotalCents: number;
    }>;
  };
}

export type OrderEvent = OrderStatusEvent | NewOrderEvent;

export function publishOrderEvent(event: OrderStatusEvent): void {
  bus.emit(`order:${event.orderId}`, event);
  bus.emit('tenant-orders', event);
}

export function publishNewOrder(event: NewOrderEvent): void {
  bus.emit('tenant-orders', event);
}

export function subscribeOrderEvents(
  orderId: string,
  handler: (e: OrderStatusEvent) => void,
): () => void {
  const channel = `order:${orderId}`;
  bus.on(channel, handler);
  return () => bus.off(channel, handler);
}

export function subscribeTenantOrders(
  tenantId: string,
  handler: (e: OrderEvent) => void,
): () => void {
  const listener = (e: OrderEvent) => {
    if (e.tenantId === tenantId) handler(e);
  };
  bus.on('tenant-orders', listener);
  return () => bus.off('tenant-orders', listener);
}
