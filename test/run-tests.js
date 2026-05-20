/**
 * Node.js test harness for WeChat Miniprogram utility modules.
 * Mocks wx.* and getApp() so the CommonJS modules can be required and tested
 * outside WeChat DevTools.
 *
 * Usage:  node test/run-tests.js
 */

'use strict'

const path = require('path')
const Module = require('module')

// --------------- wx + getApp mock ---------------

const _store = {}

global.wx = {
  getStorageSync(key) {
    const raw = _store[key]
    return raw !== undefined ? JSON.parse(JSON.stringify(raw)) : undefined
  },
  setStorageSync(key, value) {
    _store[key] = JSON.parse(JSON.stringify(value))
  }
}

const _globalData = {
  cartKey: 'freshkitchen_cart_v1',
  ordersKey: 'freshkitchen_orders_v1',
  favoritesKey: 'freshkitchen_favorites_v1',
  recentKey: 'freshkitchen_recent_dishes_v1',
  pointsKey: 'freshkitchen_points_v1'
}

global.getApp = () => ({ globalData: _globalData })

// WeChat pages use Page() / Component(); stub them out
global.Page = () => {}
global.Component = () => {}
global.App = () => {}

// --------------- WeChat-style module resolution ---------------
// WeChat miniprogram resolves require paths that escape the utils/ dir
// back into the miniprogram root tree. Hook Node's resolver as fallback.
const _origResolve = Module._resolveFilename
const mpRoot = path.resolve(__dirname, '..', 'miniprogram')
Module._resolveFilename = function (request, parent, isMain, options) {
  try {
    return _origResolve.call(this, request, parent, isMain, options)
  } catch (err) {
    if (parent && parent.filename && parent.filename.startsWith(mpRoot) && request.startsWith('.')) {
      const parentDir = path.dirname(parent.filename)
      const resolved = path.resolve(parentDir, request)
      if (!resolved.startsWith(mpRoot)) {
        const rel = path.relative(mpRoot, resolved)
        const parts = rel.split(path.sep).filter((p) => p !== '..')
        const clamped = path.join(mpRoot, ...parts)
        return _origResolve.call(this, clamped, parent, isMain, options)
      }
    }
    throw err
  }
}

// --------------- helpers ---------------

function clearStore() {
  for (const k of Object.keys(_store)) delete _store[k]
}

let passed = 0
let failed = 0

function assert(cond, msg) {
  if (cond) {
    passed++
    console.log(`  ✅  ${msg}`)
  } else {
    failed++
    console.error(`  ❌  ${msg}`)
  }
}

function assertEq(a, b, msg) {
  assert(JSON.stringify(a) === JSON.stringify(b), `${msg} — got ${JSON.stringify(a)}, want ${JSON.stringify(b)}`)
}

function section(title) {
  console.log(`\n=== ${title} ===`)
}

// --------------- resolve requires relative to miniprogram/ ---------------

function loadUtil(name) {
  return require(path.resolve(__dirname, '..', 'miniprogram', 'utils', name))
}

// --------------- tests ---------------

section('utils/menu.js — findDish & filterMenuByKeyword')
{
  const { MENU, findDish, filterMenuByKeyword, SPICY_LABEL } = loadUtil('menu.js')

  assert(Array.isArray(MENU) && MENU.length > 0, 'MENU is a non-empty array')

  const d = findDish('d001')
  assert(d !== null, 'findDish("d001") returns a dish')
  assertEq(d.name, '招牌卤肉饭', 'dish d001 name is correct')
  assertEq(d.price, 28, 'dish d001 price is 28')
  assertEq(d.categoryId, 'hot', 'dish d001 belongs to category "hot"')

  assert(findDish('nonexistent') === null, 'findDish returns null for unknown id')

  const filtered = filterMenuByKeyword(MENU, '面')
  assert(filtered.length > 0, 'filterMenuByKeyword("面") returns results')
  const allMatch = filtered.every((cat) => cat.items.every((i) => i.name.includes('面') || i.desc.includes('面')))
  assert(allMatch, 'all filtered items contain keyword')

  const noFilter = filterMenuByKeyword(MENU, '')
  assertEq(noFilter.length, MENU.length, 'empty keyword returns all categories')

  assertEq(SPICY_LABEL[0], '不辣', 'SPICY_LABEL[0] is "不辣"')
  assertEq(SPICY_LABEL[2], '中辣', 'SPICY_LABEL[2] is "中辣"')
}

section('utils/time.js — padZero & formatTime')
{
  const { padZero, formatTime } = loadUtil('time.js')

  assertEq(padZero(5), '05', 'padZero(5) → "05"')
  assertEq(padZero(12), '12', 'padZero(12) → "12"')

  const ts = new Date(2025, 0, 15, 9, 5).getTime()
  assertEq(formatTime(ts), '2025-01-15 09:05', 'formatTime produces correct string')
}

section('utils/cart.js — normalizeCart, cartCount, cartTotalYuan')
{
  clearStore()
  const { normalizeCart, cartCount, cartTotalYuan, addToCart, readCart, writeCart, mergeOrderLinesToCart } = loadUtil('cart.js')

  const raw = [
    { dishId: 'd001', qty: 2 },
    { dishId: 'd030', qty: 1 },
    { dishId: 'invalid', qty: 3 }
  ]
  const norm = normalizeCart(raw)
  assertEq(norm.length, 2, 'normalizeCart drops invalid dish')
  assertEq(norm[0].name, '招牌卤肉饭', 'normalized row carries dish name')
  assertEq(norm[0].price, 28, 'normalized row carries dish price')

  assertEq(cartCount(raw), 3, 'cartCount = 2 + 1 (invalid excluded)')
  assertEq(cartTotalYuan(raw), 28 * 2 + 8 * 1, 'cartTotalYuan = 56 + 8 = 64')

  addToCart('d001', 1)
  const cart1 = readCart()
  assertEq(cart1.length, 1, 'addToCart creates one entry')
  assertEq(cart1[0].qty, 1, 'qty is 1 after add +1')

  addToCart('d001', 2)
  assertEq(readCart()[0].qty, 3, 'qty is 3 after add +2')

  addToCart('d001', -3)
  assertEq(readCart().length, 0, 'qty 0 removes item from cart')

  writeCart([{ dishId: 'd010', qty: 1 }])
  mergeOrderLinesToCart([{ dishId: 'd020', qty: 2 }])
  const merged = readCart()
  assert(merged.some((r) => r.dishId === 'd010'), 'original item preserved after merge')
  assert(merged.some((r) => r.dishId === 'd020' && r.qty === 2), 'merged item added')
}

section('utils/marketing.js — computeMarketing')
{
  const { computeMarketing, getDishBadgeMap, getBanners, getCampaignCards, getDishPromosWithNames, DISH_PROMOS, ORDER_PROMOS } = loadUtil('marketing.js')

  assert(Array.isArray(DISH_PROMOS), 'DISH_PROMOS is an array')
  assert(Array.isArray(ORDER_PROMOS), 'ORDER_PROMOS is an array')

  const lines = [
    { dishId: 'd001', name: '招牌卤肉饭', price: 28, qty: 2 },
    { dishId: 'd020', name: '葱油拌面', price: 16, qty: 1 }
  ]
  const r = computeMarketing(lines)
  assertEq(r.goods0, 28 * 2 + 16, 'goods0 = 72')
  assert(r.dishOffYuan > 0, 'dish promo discount applied')
  assertEq(r.dishOffYuan, 2 * 2 + 2, 'dishOff = 4+2 = 6 (d001 −2×2, d020 −2×1)')
  const subAfterDish = r.goods0 - r.dishOffYuan
  assert(subAfterDish === 66, `subAfterDish = ${subAfterDish} = 66`)
  assertEq(r.orderOffYuan, 8, 'order tier: ≥60 → −8')
  assertEq(r.totalMarketingYuan, 6 + 8, 'total marketing = 14')

  const badges = getDishBadgeMap()
  assert(typeof badges === 'object' && badges['d001'], 'getDishBadgeMap returns map with d001')

  const banners = getBanners()
  assert(Array.isArray(banners) && banners.length > 0, 'getBanners returns non-empty array')

  const cards = getCampaignCards()
  assert(Array.isArray(cards) && cards.length > 0, 'getCampaignCards returns non-empty array')

  const promoNames = getDishPromosWithNames()
  assert(promoNames[0].dishName && promoNames[0].dishName !== promoNames[0].dishId, 'getDishPromosWithNames resolves dish names')
}

section('utils/favorites.js — toggle & toMap')
{
  clearStore()
  const { readIds, toggle, toMap } = loadUtil('favorites.js')

  assertEq(readIds(), [], 'favorites start empty')
  const m1 = toggle('d001')
  assert(m1['d001'] === true, 'toggle adds d001')
  const m2 = toggle('d001')
  assert(!m2['d001'], 'toggle removes d001')
  assertEq(readIds(), [], 'favorites empty after remove')

  const map = toMap(['d001', 'd002'])
  assert(map['d001'] === true && map['d002'] === true, 'toMap builds map correctly')
}

section('utils/points.js — computeEarnPoints')
{
  const { computeEarnPoints } = loadUtil('points.js')

  assertEq(computeEarnPoints(0), 0, '0 yuan → 0 points')
  assertEq(computeEarnPoints(0.5), 1, '0.5 yuan → 1 point (min 1)')
  assertEq(computeEarnPoints(28), 28, '28 yuan → 28 points')
  assertEq(computeEarnPoints(99.9), 99, '99.9 yuan → 99 points (floor)')
}

section('utils/points.js — recordEarnForOrder')
{
  clearStore()
  delete require.cache[require.resolve(path.resolve(__dirname, '..', 'miniprogram', 'utils', 'points.js'))]
  const { recordEarnForOrder, readState, getBalance, getLedgerWithTime } = loadUtil('points.js')

  const order = { id: 'ORD-001', payYuan: 64 }
  const earned = recordEarnForOrder(order)
  assertEq(earned, 64, 'recordEarnForOrder returns 64 pts for ¥64')
  assertEq(order.pointsEarned, 64, 'order.pointsEarned is set')
  assertEq(getBalance(), 64, 'balance is 64 after earning')

  const dup = recordEarnForOrder(order)
  assertEq(dup, 64, 'duplicate call returns same earned value')
  assertEq(getBalance(), 64, 'balance unchanged on duplicate')

  const ledger = getLedgerWithTime()
  assert(ledger.length === 1, 'ledger has one entry')
  assert(ledger[0].deltaText === '+64', 'ledger delta text is "+64"')
}

section('utils/ordersStore.js — CRUD')
{
  clearStore()
  delete require.cache[require.resolve(path.resolve(__dirname, '..', 'miniprogram', 'utils', 'ordersStore.js'))]
  const { readOrders, writeOrders, getOrderById, patchOrder } = loadUtil('ordersStore.js')

  assertEq(readOrders(), [], 'orders start empty')

  writeOrders([{ id: 'O1', status: 'pending', totalYuan: 50 }])
  assertEq(readOrders().length, 1, 'one order after write')

  const found = getOrderById('O1')
  assertEq(found.status, 'pending', 'getOrderById returns correct order')
  assert(getOrderById('nope') === null, 'getOrderById returns null for missing')

  patchOrder('O1', { status: 'completed' })
  assertEq(getOrderById('O1').status, 'completed', 'patchOrder updates status')
}

section('End-to-end hello world: menu → cart → marketing → order → points')
{
  clearStore()
  ;[
    'cart.js',
    'ordersStore.js',
    'favorites.js',
    'recent.js',
    'points.js'
  ].forEach((m) => {
    delete require.cache[require.resolve(path.resolve(__dirname, '..', 'miniprogram', 'utils', m))]
  })

  const { findDish } = loadUtil('menu.js')
  const { addToCart, readCart, normalizeCart, cartTotalYuan } = loadUtil('cart.js')
  const { computeMarketing } = loadUtil('marketing.js')
  const { writeOrders, getOrderById } = loadUtil('ordersStore.js')
  const { recordEarnForOrder, getBalance } = loadUtil('points.js')
  const { toggle } = loadUtil('favorites.js')
  const { recordFromOrderLines, getRecentDishes } = loadUtil('recent.js')
  const { formatTime } = loadUtil('time.js')

  console.log('\n  --- Simulating a full order flow ---')

  const dish1 = findDish('d001')
  const dish2 = findDish('d030')
  console.log(`  Browsing menu: ${dish1.name} (¥${dish1.price}), ${dish2.name} (¥${dish2.price})`)

  toggle('d001')
  console.log('  Favorited: 招牌卤肉饭')

  addToCart('d001', 2)
  addToCart('d030', 1)
  const cart = normalizeCart(readCart())
  console.log(`  Cart: ${cart.map((r) => `${r.name}×${r.qty}`).join(', ')}`)
  const total = cartTotalYuan(readCart())
  console.log(`  Cart subtotal: ¥${total}`)

  const mktg = computeMarketing(cart)
  console.log(`  Marketing: dish discounts ¥${mktg.dishOffYuan}, order discount ¥${mktg.orderOffYuan}`)
  const payYuan = mktg.goods0 - mktg.totalMarketingYuan
  console.log(`  Pay amount: ¥${payYuan}`)

  const orderId = 'ORD-' + Date.now()
  const order = {
    id: orderId,
    lines: cart,
    totalYuan: mktg.goods0,
    marketingOff: mktg.totalMarketingYuan,
    payYuan,
    status: 'pending',
    createTime: Date.now()
  }
  writeOrders([order])
  assert(getOrderById(orderId) !== null, 'order persisted to storage')
  console.log(`  Order created: ${orderId} at ${formatTime(order.createTime)}`)

  const pts = recordEarnForOrder(order)
  console.log(`  Points earned: ${pts} (balance: ${getBalance()})`)

  recordFromOrderLines(cart)
  const recent = getRecentDishes(4)
  console.log(`  Recent dishes: ${recent.map((r) => r.name).join(', ')}`)

  assert(getBalance() === pts, 'points balance matches earned amount')
  assert(recent.length > 0, 'recently ordered dishes recorded')
  console.log('\n  --- Full ordering flow completed successfully! ---')
}

// --------------- summary ---------------
console.log(`\n${'='.repeat(50)}`)
console.log(`Results: ${passed} passed, ${failed} failed`)
console.log(`${'='.repeat(50)}`)
process.exit(failed > 0 ? 1 : 0)
