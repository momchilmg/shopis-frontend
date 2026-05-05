import { useMemo, useReducer } from 'react'
import { CartContext } from './cartContext.js'
import { CART_ACTIONS, cartReducer, initialCartState } from './cartReducer.js'

function enrichItems(items) {
  return items.map((item) => ({
    ...item,
    lineTotal: item.price * item.quantity,
  }))
}

function getItemCount(items) {
  return items.reduce((total, item) => total + item.quantity, 0)
}

function getCartTotal(items) {
  return items.reduce((total, item) => total + item.price * item.quantity, 0)
}

export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(cartReducer, initialCartState)

  const value = useMemo(() => {
    const items = enrichItems(state.items)

    return {
      items,
      itemCount: getItemCount(items),
      cartTotal: getCartTotal(items),
      addItem: (item) => dispatch({ type: CART_ACTIONS.ADD_ITEM, item }),
      removeItem: (productId) =>
        dispatch({ type: CART_ACTIONS.REMOVE_ITEM, productId }),
      updateQuantity: (productId, quantity) =>
        dispatch({ type: CART_ACTIONS.UPDATE_QUANTITY, productId, quantity }),
      clearCart: () => dispatch({ type: CART_ACTIONS.CLEAR_CART }),
    }
  }, [state.items])

  return <CartContext value={value}>{children}</CartContext>
}
