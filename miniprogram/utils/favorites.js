const app = getApp()

function readIds() {
  try {
    return wx.getStorageSync(app.globalData.favoritesKey) || []
  } catch (e) {
    return []
  }
}

function writeIds(ids) {
  wx.setStorageSync(app.globalData.favoritesKey, ids)
}

function toMap(ids) {
  const m = {}
  ;(ids || []).forEach((id) => {
    m[id] = true
  })
  return m
}

function toggle(dishId) {
  let ids = readIds()
  const i = ids.indexOf(dishId)
  if (i >= 0) ids.splice(i, 1)
  else ids.unshift(dishId)
  ids = ids.slice(0, 80)
  writeIds(ids)
  return toMap(ids)
}

module.exports = { readIds, toggle, toMap }
