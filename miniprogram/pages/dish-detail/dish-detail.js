const { findDish, SPICY_LABEL } = require('../../utils/menu.js')
const { readCart, addToCart } = require('../../utils/cart.js')
const { toggle, toMap, readIds } = require('../../utils/favorites.js')
const { getDishBadgeMap } = require('../../utils/marketing.js')

Page({
  data: {
    dish: null,
    qty: 0,
    favMap: {},
    spicyText: '',
    promoBadge: ''
  },

  onLoad(options) {
    const id = options.id
    const dish = id ? findDish(id) : null
    if (!dish) {
      wx.showToast({ title: '菜品不存在', icon: 'none' })
      setTimeout(() => wx.navigateBack(), 600)
      return
    }
    const spicy = typeof dish.spicy === 'number' ? dish.spicy : 0
    this.dishId = dish.id
    const badges = getDishBadgeMap()
    this.setData({
      dish,
      spicyText: SPICY_LABEL[spicy] || '不辣',
      favMap: toMap(readIds()),
      promoBadge: badges[dish.id] || ''
    })
  },

  onShow() {
    if (!this.dishId) return
    this.syncQty()
    this.setData({ favMap: toMap(readIds()) })
  },

  syncQty() {
    const list = readCart()
    const row = list.find((x) => x.dishId === this.dishId)
    this.setData({ qty: row ? row.qty : 0 })
  },

  onToggleFav() {
    if (!this.dishId) return
    const favMap = toggle(this.dishId)
    this.setData({ favMap })
  },

  onAdd() {
    if (!this.dishId) return
    addToCart(this.dishId, 1)
    this.syncQty()
    wx.vibrateShort({ type: 'light' })
  },

  onMinus() {
    if (!this.dishId) return
    addToCart(this.dishId, -1)
    this.syncQty()
  },

  goCart() {
    wx.switchTab({ url: '/pages/cart/cart' })
  }
})
