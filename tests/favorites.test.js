require('./setup')
const { readIds, toggle, toMap } = require('../miniprogram/utils/favorites.js')

describe('favorites.js', () => {
  test('readIds returns empty array initially', () => {
    expect(readIds()).toEqual([])
  })

  test('toggle adds a dish to favorites', () => {
    const map = toggle('d001')
    expect(map['d001']).toBe(true)
    expect(readIds()).toContain('d001')
  })

  test('toggle removes an already-favorited dish', () => {
    toggle('d001')
    const map = toggle('d001')
    expect(map['d001']).toBeUndefined()
    expect(readIds()).not.toContain('d001')
  })

  test('toMap converts id array to boolean map', () => {
    const map = toMap(['d001', 'd002'])
    expect(map).toEqual({ d001: true, d002: true })
  })

  test('favorites capped at 80 items', () => {
    for (let i = 0; i < 85; i++) {
      toggle('item_' + i)
    }
    expect(readIds().length).toBeLessThanOrEqual(80)
  })
})
