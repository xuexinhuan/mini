const { readCart, writeCart, normalizeCart, cartTotalYuan, addToCart } = require('../../utils/cart.js')

Page({
  data: {
    lines: [],
    totalText: '0.00',
    empty: true
  },

  onShow() {
    this.refresh()
  },

  refresh() {
    const lines = normalizeCart(readCart())
    const yuan = cartTotalYuan(lines)
    this.setData({
      lines,
      totalText: yuan.toFixed(2),
      empty: lines.length === 0
    })
  },

  onAdd(e) {
    const id = e.currentTarget.dataset.id
    if (id) addToCart(id, 1)
    this.refresh()
  },

  onMinus(e) {
    const id = e.currentTarget.dataset.id
    if (id) addToCart(id, -1)
    this.refresh()
  },

  onClear() {
    wx.showModal({
      title: '清空购物车？',
      success: (res) => {
        if (res.confirm) {
          writeCart([])
          this.refresh()
        }
      }
    })
  },

  goMenu() {
    wx.switchTab({ url: '/pages/menu/menu' })
  },

  goCheckout() {
    if (this.data.empty) return
    wx.navigateTo({ url: '/pages/checkout/checkout' })
  },

  goMarketing() {
    wx.navigateTo({ url: '/pages/marketing/marketing' })
  }
})
