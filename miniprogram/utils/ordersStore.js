const app = getApp()

function readOrders() {
  try {
    return wx.getStorageSync(app.globalData.ordersKey) || []
  } catch (e) {
    return []
  }
}

function writeOrders(list) {
  wx.setStorageSync(app.globalData.ordersKey, list)
}

function getOrderById(orderId) {
  return readOrders().find((o) => o.id === orderId) || null
}

function patchOrder(orderId, patch) {
  const list = readOrders()
  const idx = list.findIndex((o) => o.id === orderId)
  if (idx < 0) return false
  list[idx] = { ...list[idx], ...patch }
  writeOrders(list)
  return true
}

module.exports = { readOrders, writeOrders, getOrderById, patchOrder }
