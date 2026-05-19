const { computeMarketing, getDishBadgeMap, getBanners, getCampaignCards, getDishPromosWithNames, DISH_PROMOS, ORDER_PROMOS } = require('../miniprogram/utils/marketing.js')

describe('marketing.js', () => {
  describe('computeMarketing', () => {
    test('returns zeros for empty cart', () => {
      const result = computeMarketing([])
      expect(result.goods0).toBe(0)
      expect(result.dishOffYuan).toBe(0)
      expect(result.orderOffYuan).toBe(0)
      expect(result.totalMarketingYuan).toBe(0)
    })

    test('applies per-dish discount for d001 (卤肉饭 -2/份)', () => {
      const lines = [{ dishId: 'd001', name: '招牌卤肉饭', price: 28, qty: 2 }]
      const result = computeMarketing(lines)
      expect(result.goods0).toBe(56)
      expect(result.dishOffYuan).toBe(4)
      expect(result.detailRows[0].amountYuan).toBe(4)
    })

    test('applies order-level tier (满45减3)', () => {
      const lines = [{ dishId: 'd010', name: '宫保鸡丁饭', price: 24, qty: 2 }]
      const result = computeMarketing(lines)
      expect(result.goods0).toBe(48)
      expect(result.dishOffYuan).toBe(0)
      expect(result.orderOffYuan).toBe(3)
      expect(result.orderPromo.campaignId).toBe('c-tier-a')
    })

    test('selects best tier (满88减15)', () => {
      const lines = [{ dishId: 'd011', name: '黑椒牛柳饭', price: 30, qty: 3 }]
      const result = computeMarketing(lines)
      expect(result.goods0).toBe(90)
      expect(result.orderOffYuan).toBe(15)
    })

    test('combines dish discount and order tier', () => {
      const lines = [
        { dishId: 'd001', name: '招牌卤肉饭', price: 28, qty: 2 },
        { dishId: 'd011', name: '黑椒牛柳饭', price: 30, qty: 1 }
      ]
      const result = computeMarketing(lines)
      expect(result.goods0).toBe(86)
      expect(result.dishOffYuan).toBe(4)
      // subAfterDish = 86 - 4 = 82 → 满60减8
      expect(result.orderOffYuan).toBe(8)
      expect(result.totalMarketingYuan).toBe(12)
    })
  })

  test('getDishBadgeMap returns badge for promo dishes', () => {
    const map = getDishBadgeMap()
    expect(map['d001']).toBe('直降2元')
    expect(map['d002']).toBe('直降3元')
  })

  test('getBanners returns array of banners', () => {
    const banners = getBanners()
    expect(banners.length).toBeGreaterThan(0)
    expect(banners[0].title).toBeTruthy()
  })

  test('getCampaignCards returns cards', () => {
    const cards = getCampaignCards()
    expect(cards.length).toBeGreaterThan(0)
  })

  test('getDishPromosWithNames includes dish names', () => {
    const promos = getDishPromosWithNames()
    expect(promos[0].dishName).toBe('招牌卤肉饭')
  })
})
