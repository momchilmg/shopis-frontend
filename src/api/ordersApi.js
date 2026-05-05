import { apiRequest } from './httpClient.js'

function orderRequest(order) {
  return {
    customerName: order.customerName,
    customerEmail: order.customerEmail,
    customerPhone: order.customerPhone,
    shippingAddress: order.shippingAddress,
    items: order.items.map((item) => ({
      productId: item.productId,
      quantity: item.quantity,
    })),
  }
}

function lookupRequest(lookup) {
  return {
    orderNumber: lookup.orderNumber,
    customerEmail: lookup.customerEmail,
  }
}

export function createOrder(order) {
  return apiRequest('/api/orders', {
    method: 'POST',
    body: orderRequest(order),
  })
}

export function lookupOrder(lookup) {
  return apiRequest('/api/orders/lookup', {
    method: 'POST',
    body: lookupRequest(lookup),
  })
}
