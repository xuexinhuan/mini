const app = getApp()
const { findDish } = require('./menu.js')

const MAX = 16

function readIds() {
  try {
    return wx.getStorageSync(app.globalData.recentKey) || []
  } catch (e) {
    return []
  }
}

function writeIds(ids) {
  wx.setStorageSync(app.globalData.recentKey, ids)
}

/** 下单后记录点过的菜（用于「我常点」） */
function recordFromOrderLines(lines) {
  const incoming = (lines || []).map((x) => x.dishId).filter(Boolean)
  if (incoming.length === 0) return
  let merged = [...incoming, ...readIds()]
  const seen = new Set()
  merged = merged.filter((id) => {
    if (seen.has(id)) return false
    seen.add(id)
    return true
  })
  writeIds(merged.slice(0, MAX))
}

function getRecentDishes(limit) {
  const n = limit || 8
  return readIds()
    .map((id) => {
      const d = findDish(id)
      return d ? { id: d.id, name: d.name } : null
    })
    .filter(Boolean)
    .slice(0, n)
}

module.exports = { recordFromOrderLines, getRecentDishes }
