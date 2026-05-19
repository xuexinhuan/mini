require('./setup')
const { readCart, writeCart, normalizeCart, cartCount, cartTotalYuan, addToCart, mergeOrderLinesToCart } = require('../miniprogram/utils/cart.js')

describe('cart.js', () => {
  test('readCart returns empty array when no data', () => {
    expect(readCart()).toEqual([])
  })

  test('writeCart + readCart round-trip', () => {
    const items = [{ dishId: 'd001', qty: 2 }]
    writeCart(items)
    expect(readCart()).toEqual(items)
  })

  test('normalizeCart enriches items with dish info', () => {
    const raw = [{ dishId: 'd001', qty: 2 }]
    const norm = normalizeCart(raw)
    expect(norm).toHaveLength(1)
    expect(norm[0].name).toBe('招牌卤肉饭')
    expect(norm[0].price).toBe(28)
    expect(norm[0].qty).toBe(2)
  })

  test('normalizeCart removes invalid dishes', () => {
    const raw = [{ dishId: 'nonexistent', qty: 1 }]
    expect(normalizeCart(raw)).toEqual([])
  })

  test('normalizeCart removes zero-qty items', () => {
    const raw = [{ dishId: 'd001', qty: 0 }]
    expect(normalizeCart(raw)).toEqual([])
  })

  test('cartCount sums quantities', () => {
    const raw = [
      { dishId: 'd001', qty: 2 },
      { dishId: 'd002', qty: 3 }
    ]
    expect(cartCount(raw)).toBe(5)
  })

  test('cartTotalYuan computes total price', () => {
    const raw = [
      { dishId: 'd001', qty: 2 },
      { dishId: 'd002', qty: 1 }
    ]
    expect(cartTotalYuan(raw)).toBe(28 * 2 + 26 * 1)
  })

  test('addToCart adds new dish', () => {
    const result = addToCart('d001', 1)
    expect(result).toHaveLength(1)
    expect(result[0]).toEqual({ dishId: 'd001', qty: 1 })
  })

  test('addToCart increments existing dish', () => {
    addToCart('d001', 1)
    const result = addToCart('d001', 2)
    expect(result[0].qty).toBe(3)
  })

  test('addToCart removes dish when qty reaches 0', () => {
    addToCart('d001', 3)
    const result = addToCart('d001', -3)
    expect(result).toHaveLength(0)
  })

  test('mergeOrderLinesToCart merges multiple lines', () => {
    mergeOrderLinesToCart([
      { dishId: 'd001', qty: 2 },
      { dishId: 'd002', qty: 1 }
    ])
    const cart = readCart()
    expect(cart).toHaveLength(2)
    expect(cart.find((x) => x.dishId === 'd001').qty).toBe(2)
    expect(cart.find((x) => x.dishId === 'd002').qty).toBe(1)
  })
})
