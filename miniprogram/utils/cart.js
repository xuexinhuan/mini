const app = getApp()
const { findDish } = require('../../utils/menu.js')

function readCart() {
  try {
    return wx.getStorageSync(app.globalData.cartKey) || []
  } catch (e) {
    return []
  }
}

function writeCart(list) {
  wx.setStorageSync(app.globalData.cartKey, list)
}

function normalizeCart(list) {
  return (list || [])
    .map((row) => {
      const dish = findDish(row.dishId)
      if (!dish) return null
      const qty = Math.max(0, parseInt(row.qty, 10) || 0)
      if (qty === 0) return null
      return {
        dishId: row.dishId,
        name: dish.name,
        price: dish.price,
        qty
      }
    })
    .filter(Boolean)
}

function cartCount(list) {
  return normalizeCart(list).reduce((s, x) => s + x.qty, 0)
}

function cartTotalYuan(list) {
  return normalizeCart(list).reduce((s, x) => s + x.price * x.qty, 0)
}

function addToCart(dishId, delta) {
  const list = readCart()
  const idx = list.findIndex((x) => x.dishId === dishId)
  const cur = idx >= 0 ? list[idx].qty : 0
  const next = Math.max(0, cur + delta)
  if (next === 0) {
    if (idx >= 0) list.splice(idx, 1)
  } else if (idx >= 0) {
    list[idx].qty = next
  } else {
    list.push({ dishId, qty: next })
  }
  writeCart(list)
  return list
}

/** 再来一单：按行数量加入购物车 */
function mergeOrderLinesToCart(lines) {
  ;(lines || []).forEach((row) => {
    const q = parseInt(row.qty, 10) || 0
    if (q > 0 && row.dishId) addToCart(row.dishId, q)
  })
}

module.exports = {
  readCart,
  writeCart,
  normalizeCart,
  cartCount,
  cartTotalYuan,
  addToCart,
  mergeOrderLinesToCart
}
