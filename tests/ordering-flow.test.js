/**
 * Integration test: full ordering flow end-to-end.
 * Simulates a user browsing the menu, adding dishes to cart,
 * checking out with marketing discounts, placing an order, and earning points.
 */
require('./setup')
const { findDish, MENU, filterMenuByKeyword } = require('../miniprogram/utils/menu.js')
const { addToCart, readCart, normalizeCart, cartCount, cartTotalYuan, writeCart } = require('../miniprogram/utils/cart.js')
const { computeMarketing } = require('../miniprogram/utils/marketing.js')
const { writeOrders, readOrders, getOrderById, patchOrder } = require('../miniprogram/utils/ordersStore.js')
const { toggle, readIds } = require('../miniprogram/utils/favorites.js')
const { recordFromOrderLines, getRecentDishes } = require('../miniprogram/utils/recent.js')
const { recordEarnForOrder, getBalance } = require('../miniprogram/utils/points.js')

describe('Full ordering flow', () => {
  test('user browses menu, adds to cart, checks out, earns points', () => {
    // 1. Browse menu - search for noodles
    const noodleResults = filterMenuByKeyword(MENU, '面')
    expect(noodleResults.length).toBeGreaterThan(0)

    // 2. View dish detail
    const dish = findDish('d001')
    expect(dish.name).toBe('招牌卤肉饭')
    expect(dish.price).toBe(28)

    // 3. Favorite the dish
    const favMap = toggle('d001')
    expect(favMap['d001']).toBe(true)

    // 4. Add items to cart
    addToCart('d001', 2) // 2x 卤肉饭 @ 28
    addToCart('d002', 1) // 1x 藤椒鸡饭 @ 26
    addToCart('d030', 1) // 1x 酸梅汤 @ 8

    // Verify cart state
    const cart = readCart()
    expect(cart).toHaveLength(3)
    expect(cartCount(cart)).toBe(4)
    expect(cartTotalYuan(cart)).toBe(28 * 2 + 26 + 8) // = 90

    // 5. Normalize cart for checkout
    const lines = normalizeCart(cart)
    expect(lines).toHaveLength(3)
    expect(lines[0].name).toBe('招牌卤肉饭')

    // 6. Compute marketing discounts
    const mkt = computeMarketing(lines)
    expect(mkt.goods0).toBe(90)
    // d001: 2/份 x 2 = 4; d002: 3/份 x 1 = 3
    expect(mkt.dishOffYuan).toBe(7)
    // subAfterDish = 90 - 7 = 83 -> tier 满60减8
    expect(mkt.orderOffYuan).toBe(8)
    expect(mkt.totalMarketingYuan).toBe(15)

    // 7. Calculate final payment
    const payYuan = mkt.goods0 - mkt.totalMarketingYuan
    expect(payYuan).toBe(75)

    // 8. Place order
    const order = {
      id: 'ORD_TEST_001',
      lines,
      goods0: mkt.goods0,
      marketingOff: mkt.totalMarketingYuan,
      payYuan,
      status: 'pending',
      serviceType: 'dine-in',
      createdAt: Date.now()
    }
    const orders = readOrders()
    orders.unshift(order)
    writeOrders(orders)

    // Verify order stored
    expect(readOrders()).toHaveLength(1)
    expect(getOrderById(order.id).payYuan).toBe(75)

    // 9. Clear cart after ordering
    writeCart([])
    expect(readCart()).toEqual([])

    // 10. Record points
    const earned = recordEarnForOrder(order)
    expect(earned).toBe(75)
    expect(getBalance()).toBe(75)

    // 11. Record recently ordered dishes
    recordFromOrderLines(lines)
    const recent = getRecentDishes()
    expect(recent.length).toBe(3)

    // 12. Complete the order (simulates receiving food)
    patchOrder(order.id, { status: 'completed' })
    expect(getOrderById(order.id).status).toBe('completed')
  })
})
