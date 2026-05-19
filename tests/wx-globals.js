/**
 * Define WeChat miniprogram globals for testing.
 * Runs before each test suite via setupFiles.
 */
const storage = new Map()

global.__wxTestStorage = storage

global.wx = {
  getStorageSync(key) {
    const val = storage.get(key)
    return val !== undefined ? JSON.parse(JSON.stringify(val)) : ''
  },
  setStorageSync(key, value) {
    storage.set(key, JSON.parse(JSON.stringify(value)))
  },
  removeStorageSync(key) {
    storage.delete(key)
  },
  switchTab() {},
  navigateTo() {},
  navigateBack() {},
  showToast() {},
  showModal() {}
}

global.getApp = () => ({
  globalData: {
    cartKey: 'freshkitchen_cart_v1',
    ordersKey: 'freshkitchen_orders_v1',
    favoritesKey: 'freshkitchen_favorites_v1',
    recentKey: 'freshkitchen_recent_dishes_v1',
    pointsKey: 'freshkitchen_points_v1'
  }
})
