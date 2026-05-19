require('./setup')
const { readOrders, writeOrders, getOrderById, patchOrder } = require('../miniprogram/utils/ordersStore.js')

describe('ordersStore.js', () => {
  test('readOrders returns empty array initially', () => {
    expect(readOrders()).toEqual([])
  })

  test('writeOrders + readOrders round-trip', () => {
    const orders = [{ id: 'o1', status: 'pending', totalYuan: 56 }]
    writeOrders(orders)
    expect(readOrders()).toEqual(orders)
  })

  test('getOrderById finds an order', () => {
    writeOrders([
      { id: 'o1', status: 'pending' },
      { id: 'o2', status: 'done' }
    ])
    expect(getOrderById('o2').status).toBe('done')
  })

  test('getOrderById returns null for missing id', () => {
    writeOrders([{ id: 'o1' }])
    expect(getOrderById('missing')).toBeNull()
  })

  test('patchOrder updates an order', () => {
    writeOrders([{ id: 'o1', status: 'pending', totalYuan: 56 }])
    const ok = patchOrder('o1', { status: 'completed' })
    expect(ok).toBe(true)
    expect(getOrderById('o1').status).toBe('completed')
    expect(getOrderById('o1').totalYuan).toBe(56)
  })

  test('patchOrder returns false for missing order', () => {
    writeOrders([{ id: 'o1' }])
    expect(patchOrder('missing', { status: 'x' })).toBe(false)
  })
})
