export const CART_ACTIONS = {
  ADD_ITEM: 'ADD_ITEM',
  REMOVE_ITEM: 'REMOVE_ITEM',
  UPDATE_QUANTITY: 'UPDATE_QUANTITY',
  CLEAR_CART: 'CLEAR_CART',
}

export const initialCartState = {
  items: [],
}

function toQuantity(value) {
  const quantity = Number(value)

  if (!Number.isFinite(quantity)) {
    return 1
  }

  return Math.max(1, Math.floor(quantity))
}

function toCartItem(item) {
  return {
    productId: item.productId,
    name: item.name,
    price: Number(item.price) || 0,
    quantity: toQuantity(item.quantity ?? 1),
    stockQuantity: Number(item.stockQuantity) || 0,
  }
}

export function cartReducer(state, action) {
  switch (action.type) {
    case CART_ACTIONS.ADD_ITEM: {
      const incomingItem = toCartItem(action.item)
      const existingItem = state.items.find(
        (item) => item.productId === incomingItem.productId,
      )

      if (!existingItem) {
        return {
          ...state,
          items: [...state.items, incomingItem],
        }
      }

      return {
        ...state,
        items: state.items.map((item) =>
          item.productId === incomingItem.productId
            ? { ...item, quantity: Math.min(item.quantity + incomingItem.quantity, item.stockQuantity) }
            : item,
        ),
      }
    }

    case CART_ACTIONS.REMOVE_ITEM:
      return {
        ...state,
        items: state.items.filter((item) => item.productId !== action.productId),
      }

    case CART_ACTIONS.UPDATE_QUANTITY:
      return {
        ...state,
        items: state.items.map((item) =>
          item.productId === action.productId
            ? { ...item, quantity: Math.min(toQuantity(action.quantity), item.stockQuantity) }
            : item,
        ),
      }

    case CART_ACTIONS.CLEAR_CART:
      return initialCartState

    default:
      return state
  }
}
