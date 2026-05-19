const { MENU, findDish, filterMenuByKeyword, SPICY_LABEL } = require('../miniprogram/utils/menu.js')

describe('menu.js', () => {
  test('MENU has 4 categories', () => {
    expect(MENU).toHaveLength(4)
    expect(MENU.map((c) => c.id)).toEqual(['hot', 'rice', 'noodle', 'drink'])
  })

  test('each category has items with required fields', () => {
    MENU.forEach((cat) => {
      expect(cat.name).toBeTruthy()
      cat.items.forEach((item) => {
        expect(item.id).toBeTruthy()
        expect(item.name).toBeTruthy()
        expect(typeof item.price).toBe('number')
        expect(item.price).toBeGreaterThan(0)
      })
    })
  })

  test('findDish returns dish with category info', () => {
    const dish = findDish('d001')
    expect(dish).not.toBeNull()
    expect(dish.name).toBe('招牌卤肉饭')
    expect(dish.price).toBe(28)
    expect(dish.categoryId).toBe('hot')
    expect(dish.categoryName).toBe('热销')
  })

  test('findDish returns null for unknown id', () => {
    expect(findDish('unknown')).toBeNull()
    expect(findDish(null)).toBeNull()
  })

  test('filterMenuByKeyword filters by name', () => {
    const result = filterMenuByKeyword(MENU, '卤肉')
    expect(result).toHaveLength(1)
    expect(result[0].items[0].name).toContain('卤肉')
  })

  test('filterMenuByKeyword returns full menu for empty keyword', () => {
    expect(filterMenuByKeyword(MENU, '')).toEqual(MENU)
    expect(filterMenuByKeyword(MENU, '  ')).toEqual(MENU)
    expect(filterMenuByKeyword(MENU, null)).toEqual(MENU)
  })

  test('SPICY_LABEL has valid entries', () => {
    expect(SPICY_LABEL[0]).toBe('不辣')
    expect(SPICY_LABEL[1]).toBe('微辣')
    expect(SPICY_LABEL[2]).toBe('中辣')
  })
})
