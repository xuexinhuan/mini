require('./setup')
const { recordFromOrderLines, getRecentDishes } = require('../miniprogram/utils/recent.js')

describe('recent.js', () => {
  test('getRecentDishes returns empty initially', () => {
    expect(getRecentDishes()).toEqual([])
  })

  test('recordFromOrderLines stores dish ids', () => {
    recordFromOrderLines([
      { dishId: 'd001', qty: 1 },
      { dishId: 'd002', qty: 2 }
    ])
    const recent = getRecentDishes()
    expect(recent).toHaveLength(2)
    expect(recent[0].name).toBe('招牌卤肉饭')
  })

  test('recordFromOrderLines deduplicates', () => {
    recordFromOrderLines([{ dishId: 'd001', qty: 1 }])
    recordFromOrderLines([{ dishId: 'd001', qty: 1 }, { dishId: 'd003', qty: 1 }])
    const recent = getRecentDishes(10)
    const ids = recent.map((r) => r.id)
    expect(ids.filter((id) => id === 'd001')).toHaveLength(1)
  })

  test('recent dishes capped at MAX=16', () => {
    const lines = Array.from({ length: 20 }, (_, i) => ({ dishId: 'd' + i, qty: 1 }))
    recordFromOrderLines(lines)
    const state = wx.getStorageSync('freshkitchen_recent_dishes_v1')
    expect(state.length).toBeLessThanOrEqual(16)
  })
})
