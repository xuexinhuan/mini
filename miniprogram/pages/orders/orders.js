const { readOrders } = require('../../utils/ordersStore.js')
const { getBalance } = require('../../utils/points.js')
const { formatTime } = require('../../utils/time.js')

Page({
  data: {
    orders: [],
    pointsBalance: 0
  },

  onShow() {
    const raw = readOrders()
    const orders = raw.map((o) => {
      const pay = o.payYuan != null ? o.payYuan : o.totalYuan
      const pe = o.pointsEarned != null ? o.pointsEarned : 0
      return {
        ...o,
        timeText: formatTime(o.createdAt),
        payText: (Number(pay) || 0).toFixed(2),
        pointsText: pe > 0 ? `+${pe} 积分` : ''
      }
    })
    this.setData({
      orders,
      pointsBalance: getBalance()
    })
  },

  goMenu() {
    wx.switchTab({ url: '/pages/menu/menu' })
  },

  onOpenOrder(e) {
    const id = e.currentTarget.dataset.id
    if (id) wx.navigateTo({ url: `/pages/order-detail/order-detail?id=${id}` })
  },

  goPoints() {
    wx.navigateTo({ url: '/pages/points/points' })
  }
})
