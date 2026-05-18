const { getOrderById, patchOrder } = require('../../utils/ordersStore.js')
const { mergeOrderLinesToCart } = require('../../utils/cart.js')
const { formatTime } = require('../../utils/time.js')

Page({
  data: {
    order: null,
    timeText: '',
    etaText: '',
    canComplete: false,
    canReorder: false,
    marketingRows: [],
    showMarketing: false,
    marketingSumText: '0.00',
    showCoupon: false,
    couponDiscountText: '0.00',
    showPoints: false,
    pointsEarned: 0
  },

  onLoad(options) {
    const id = options.id
    const order = id ? getOrderById(id) : null
    if (!order) {
      wx.showToast({ title: '订单不存在', icon: 'none' })
      setTimeout(() => wx.navigateBack(), 600)
      return
    }
    this.orderId = order.id
    this.applyOrder(order)
  },

  onShow() {
    if (!this.orderId) return
    const order = getOrderById(this.orderId)
    if (order) this.applyOrder(order)
  },

  applyOrder(order) {
    const lines = (order.lines || []).map((l) => ({
      ...l,
      subtotal: (l.price * l.qty).toFixed(2)
    }))
    const enriched = { ...order, lines }
    const status = order.status || ''
    const canComplete = status === '待取餐' || status === '制作中'
    const canReorder = lines.length > 0
    const etaText = status === '已完成' ? '感谢光临，欢迎再来' : '门店演示 · 预计 12–18 分钟可取餐'

    const mkSum = Number(order.marketingDiscountYuan) || 0
    const marketingRows = (order.marketingDetails || []).map((d, idx) => ({
      key: `${d.campaignId || 'mk'}-${idx}`,
      campaignTitle: d.campaignTitle || '营销活动',
      label: d.label,
      amount: Number(d.amountYuan).toFixed(2)
    }))
    const showMarketing = mkSum > 0 || marketingRows.length > 0
    const couponAmt =
      order.couponDiscountYuan != null ? Number(order.couponDiscountYuan) : Number(order.discountYuan) || 0
    const showCoupon = couponAmt > 0

    const pe = Number(order.pointsEarned) || 0
    const showPoints = pe > 0

    this.setData({
      order: enriched,
      timeText: formatTime(order.createdAt),
      canComplete,
      canReorder,
      etaText,
      marketingRows,
      showMarketing,
      marketingSumText: mkSum.toFixed(2),
      showCoupon,
      couponDiscountText: couponAmt.toFixed(2),
      showPoints,
      pointsEarned: pe
    })
  },

  onComplete() {
    if (!this.orderId) return
    patchOrder(this.orderId, { status: '已完成', completedAt: Date.now() })
    wx.showToast({ title: '已标记完成', icon: 'success' })
    this.applyOrder(getOrderById(this.orderId))
  },

  onReorder() {
    const order = this.data.order
    if (!order || !order.lines) return
    mergeOrderLinesToCart(order.lines)
    wx.showToast({ title: '已加入购物车', icon: 'success' })
    setTimeout(() => {
      wx.switchTab({ url: '/pages/cart/cart' })
    }, 400)
  }
})
