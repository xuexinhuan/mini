const { MENU, filterMenuByKeyword } = require('../../utils/menu.js')
const { readCart, addToCart, cartCount } = require('../../utils/cart.js')
const { toggle, toMap, readIds } = require('../../utils/favorites.js')
const { getRecentDishes } = require('../../utils/recent.js')
const { getBanners, getDishBadgeMap } = require('../../utils/marketing.js')

Page({
  data: {
    searchKeyword: '',
    onlyFav: false,
    displayCategories: MENU,
    activeCat: MENU[0].id,
    cartBadge: 0,
    qtyMap: {},
    favMap: {},
    recentChips: [],
    marketingBanners: [],
    promoBadge: {}
  },

  onShow() {
    this.syncCart()
    this.refreshMeta()
  },

  refreshMeta() {
    const favMap = toMap(readIds())
    const recentChips = getRecentDishes(8)
    this.setData({
      favMap,
      recentChips,
      marketingBanners: getBanners(),
      promoBadge: getDishBadgeMap()
    })
    this.recomputeMenu()
  },

  recomputeMenu() {
    const { searchKeyword, onlyFav, favMap } = this.data
    let list = filterMenuByKeyword(MENU, searchKeyword)
    if (onlyFav) {
      list = list
        .map((cat) => ({
          ...cat,
          items: cat.items.filter((d) => favMap[d.id])
        }))
        .filter((cat) => cat.items.length > 0)
    }
    let activeCat = this.data.activeCat
    if (!list.length) {
      activeCat = ''
    } else if (!list.some((c) => c.id === activeCat)) {
      activeCat = list[0].id
    }
    this.setData({ displayCategories: list, activeCat })
  },

  syncCart() {
    const list = readCart()
    const qtyMap = {}
    list.forEach((x) => {
      qtyMap[x.dishId] = x.qty
    })
    this.setData({
      qtyMap,
      cartBadge: cartCount(list)
    })
  },

  onSearchInput(e) {
    this.setData({ searchKeyword: e.detail.value || '' })
    this.recomputeMenu()
  },

  onClearSearch() {
    this.setData({ searchKeyword: '' })
    this.recomputeMenu()
  },

  onToggleOnlyFav() {
    this.setData({ onlyFav: !this.data.onlyFav })
    this.recomputeMenu()
  },

  onTapCategory(e) {
    const id = e.currentTarget.dataset.id
    if (id) this.setData({ activeCat: id })
  },

  onAdd(e) {
    const id = e.currentTarget.dataset.id
    if (!id) return
    addToCart(id, 1)
    this.syncCart()
    wx.vibrateShort({ type: 'light' })
  },

  onMinus(e) {
    const id = e.currentTarget.dataset.id
    if (!id) return
    addToCart(id, -1)
    this.syncCart()
  },

  onToggleFav(e) {
    const id = e.currentTarget.dataset.id
    if (!id) return
    const favMap = toggle(id)
    this.setData({ favMap })
    this.recomputeMenu()
  },

  onOpenDetail(e) {
    const id = e.currentTarget.dataset.id
    if (id) wx.navigateTo({ url: `/pages/dish-detail/dish-detail?id=${id}` })
  },

  onRecentTap(e) {
    const id = e.currentTarget.dataset.id
    if (id) wx.navigateTo({ url: `/pages/dish-detail/dish-detail?id=${id}` })
  },

  goMarketing() {
    wx.navigateTo({ url: '/pages/marketing/marketing' })
  },

  goCart() {
    wx.switchTab({ url: '/pages/cart/cart' })
  }
})
