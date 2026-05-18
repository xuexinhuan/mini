/**
 * 营销活动（演示数据，可对接 CMS / 营销中台）
 * - 菜品直降：指定 dishId 每份减固定金额
 * - 订单满减：在「菜品直降后」的小计上，取优惠力度最大的一条（互斥档位）
 */

const DISH_PROMOS = [
  { campaignId: 'c-flash', campaignTitle: '爆款直降', dishId: 'd001', perUnitOff: 2, badge: '直降2元' },
  { campaignId: 'c-flash', campaignTitle: '爆款直降', dishId: 'd002', perUnitOff: 3, badge: '直降3元' },
  { campaignId: 'c-noodle', campaignTitle: '面食加享', dishId: 'd020', perUnitOff: 2, badge: '减2元' }
]

/** 满减档位：同一订单只享受其中减得最多的一条 */
const ORDER_PROMOS = [
  { campaignId: 'c-tier-a', title: '满45减3·会员日', minYuan: 45, offYuan: 3 },
  { campaignId: 'c-tier-b', title: '满60减8·家庭聚餐', minYuan: 60, offYuan: 8 },
  { campaignId: 'c-tier-c', title: '满88减15·周末加菜', minYuan: 88, offYuan: 15 }
]

/** 首页轮播 / 入口展示 */
const BANNERS = [
  {
    id: 'b1',
    theme: 'warm',
    title: '爆款直降',
    sub: '卤肉饭、藤椒鸡、葱油拌面每份立减',
    tag: 'HOT'
  },
  {
    id: 'b2',
    theme: 'gold',
    title: '满减三档',
    sub: '先享菜品直降，再享满45/60/88减',
    tag: '减'
  },
  {
    id: 'b3',
    theme: 'green',
    title: '活动说明',
    sub: '结算自动计算，与优惠券叠加',
    tag: '规则'
  }
]

/** 活动专区页文案 */
const CAMPAIGN_CARDS = [
  {
    id: 'c-flash',
    name: '爆款直降',
    period: '长期有效（演示）',
    rules: ['指定菜品每份立减固定金额，与购物车数量相乘。', '优惠计入「营销活动」明细。']
  },
  {
    id: 'c-tier',
    name: '阶梯满减',
    period: '长期有效（演示）',
    rules: [
      '在扣除「菜品直降」后的金额上判断是否满足档位。',
      '满45减3、满60减8、满88减15 三档互斥，自动选减得最多的一条。'
    ]
  },
  {
    id: 'c-stack',
    name: '与优惠券',
    period: '结算说明',
    rules: ['营销活动优惠后金额，再参与您选择的优惠券门槛与减免。', '对接后端时可配置互斥规则。']
  }
]

function dishPromoById() {
  const m = {}
  DISH_PROMOS.forEach((p) => {
    m[p.dishId] = p
  })
  return m
}

/** 购物车行：{ dishId, name, price, qty } */
function computeMarketing(lines) {
  const rows = (lines || []).map((l) => ({
    dishId: l.dishId,
    name: l.name,
    price: Number(l.price) || 0,
    qty: parseInt(l.qty, 10) || 0
  }))
  const dp = dishPromoById()
  const dishRows = []
  let dishOff = 0
  let goods0 = 0

  rows.forEach((line) => {
    if (line.qty <= 0) return
    const sub = line.price * line.qty
    goods0 += sub
    const p = dp[line.dishId]
    if (p) {
      const off = Math.min(p.perUnitOff * line.qty, sub)
      dishOff += off
      dishRows.push({
        campaignId: p.campaignId,
        campaignTitle: p.campaignTitle,
        label: `${line.name}`,
        amountYuan: off
      })
    }
  })

  const subAfterDish = Math.max(0, goods0 - dishOff)
  let best = null
  ORDER_PROMOS.forEach((p) => {
    if (subAfterDish >= p.minYuan) {
      if (!best || p.offYuan > best.offYuan) best = p
    }
  })
  const orderOff = best ? best.offYuan : 0
  const orderRow = best
    ? {
        campaignId: best.campaignId,
        campaignTitle: '订单满减',
        label: best.title,
        amountYuan: orderOff
      }
    : null

  const detailRows = [...dishRows]
  if (orderRow) detailRows.push(orderRow)

  return {
    goods0,
    dishOffYuan: dishOff,
    orderOffYuan: orderOff,
    orderPromo: best,
    detailRows,
    totalMarketingYuan: dishOff + orderOff
  }
}

function getDishBadgeMap() {
  const m = {}
  DISH_PROMOS.forEach((p) => {
    m[p.dishId] = p.badge || `减${p.perUnitOff}元`
  })
  return m
}

function getBanners() {
  return BANNERS
}

function getCampaignCards() {
  return CAMPAIGN_CARDS
}

function getDishPromosWithNames() {
  const { findDish } = require('./menu.js')
  return DISH_PROMOS.map((p) => ({
    ...p,
    dishName: (findDish(p.dishId) || {}).name || p.dishId
  }))
}

module.exports = {
  computeMarketing,
  getDishBadgeMap,
  getBanners,
  getCampaignCards,
  getDishPromosWithNames,
  DISH_PROMOS,
  ORDER_PROMOS
}
