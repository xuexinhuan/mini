const { getCampaignCards, getDishPromosWithNames, ORDER_PROMOS } = require('../../utils/marketing.js')

Page({
  data: {
    cards: [],
    dishPromos: [],
    orderPromos: ORDER_PROMOS
  },

  onLoad() {
    this.setData({
      cards: getCampaignCards(),
      dishPromos: getDishPromosWithNames()
    })
  },

  goMenu() {
    wx.switchTab({ url: '/pages/menu/menu' })
  }
})
