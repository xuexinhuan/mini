require('./setup')
const { computeEarnPoints, readState, getBalance, getLedgerWithTime, recordEarnForOrder } = require('../miniprogram/utils/points.js')

describe('points.js', () => {
  test('computeEarnPoints: 1 point per yuan', () => {
    expect(computeEarnPoints(56)).toBe(56)
    expect(computeEarnPoints(0.5)).toBe(1)
    expect(computeEarnPoints(0)).toBe(0)
    expect(computeEarnPoints(-5)).toBe(0)
  })

  test('readState returns initial state', () => {
    const state = readState()
    expect(state.balance).toBe(0)
    expect(state.ledger).toEqual([])
  })

  test('getBalance starts at 0', () => {
    expect(getBalance()).toBe(0)
  })

  test('recordEarnForOrder credits points', () => {
    const order = { id: 'o1', payYuan: 56 }
    const earned = recordEarnForOrder(order)
    expect(earned).toBe(56)
    expect(order.pointsEarned).toBe(56)
    expect(getBalance()).toBe(56)
  })

  test('recordEarnForOrder does not duplicate', () => {
    const order = { id: 'o2', payYuan: 30 }
    recordEarnForOrder(order)
    recordEarnForOrder(order)
    expect(getBalance()).toBe(30)
  })

  test('getLedgerWithTime formats entries', () => {
    recordEarnForOrder({ id: 'o3', payYuan: 10 })
    const ledger = getLedgerWithTime()
    expect(ledger.length).toBe(1)
    expect(ledger[0].deltaText).toBe('+10')
    expect(ledger[0].timeText).toMatch(/\d+\/\d+ \d+:\d+/)
  })
})
