const { readCart, writeCart, normalizeCart } = require('../../utils/cart.js')
const { readOrders, writeOrders } = require('../../utils/ordersStore.js')
const { recordFromOrderLines } = require('../../utils/recent.js')
const { computeMarketing } = require('../../utils/marketing.js')
const { recordEarnForOrder, computeEarnPoints } = require('../../utils/points.js')

const COUPONS = [
  { id: '', title: '不使用优惠', minYuan: 0, minus: 0 },
  { id: 'm50-5', title: '满50减5元', minYuan: 50, minus: 5 },
  { id: 'm80-12', title: '满80减12元', minYuan: 80, minus: 12 }
]

Page({
  data: {
    lines: [],
    goodsText: '0.00',
    marketingRows: [],
    marketingSumText: '0.00',
    hasMarketing: false,
    discountText: '0.00',
    hasCouponDiscount: false,
    totalText: '0.00',
    remark: '',
    phone: '',
    name: '',
    serviceType: 'dine',
    tableNo: '',
    coupons: COUPONS,
    couponIndex: 0,
    couponHint: '',
    pickupAddr: '自提点：鲜厨中山北路店（演示）',
    expectedPoints: 0
  },

  onLoad() {
    this._ready = false
    this.reloadFromCart()
  },

  onShow() {
    if (this._ready) this.reloadFromCart()
    this._ready = true
  },

  reloadFromCart() {
    const lines = normalizeCart(readCart())
    if (lines.length === 0) {
      if (this._ready) {
        wx.navigateBack()
      } else {
        wx.showToast({ title: '购物车为空', icon: 'none' })
        setTimeout(() => wx.navigateBack(), 800)
      }
      return
    }
    const displayLines = lines.map((x) => ({
      ...x,
      subtotal: (x.price * x.qty).toFixed(2)
    }))
    this.setData({ lines: displayLines }, () => this.recomputeBill())
  },

  recomputeBill() {
    const { lines, couponIndex } = this.data
    const baseLines = lines.map(({ dishId, name, price, qty }) => ({ dishId, name, price, qty }))
    const m = computeMarketing(baseLines)
    const goods0 = m.goods0
    const afterMarketing = Math.max(0, goods0 - m.totalMarketingYuan)

    const coupon = COUPONS[couponIndex] || COUPONS[0]
    let couponDiscount = 0
    let hint = ''
    if (coupon.id) {
      if (afterMarketing >= coupon.minYuan) {
        couponDiscount = coupon.minus
      } else {
        hint = `差 ¥${(coupon.minYuan - afterMarketing).toFixed(2)} 可用「${coupon.title}」`
      }
    }

    const pay = Math.max(0, afterMarketing - couponDiscount)
    const marketingRows = m.detailRows.map((r, idx) => ({
      key: `${r.campaignId}-${idx}-${r.label}`,
      lineTitle: r.campaignTitle,
      lineSub: r.label,
      amount: r.amountYuan.toFixed(2)
    }))

    const expectedPoints = computeEarnPoints(pay)

    this.setData({
      goodsText: goods0.toFixed(2),
      marketingRows,
      marketingSumText: m.totalMarketingYuan.toFixed(2),
      hasMarketing: m.totalMarketingYuan > 0,
      discountText: couponDiscount.toFixed(2),
      hasCouponDiscount: couponDiscount > 0,
      totalText: pay.toFixed(2),
      couponHint: hint,
      expectedPoints
    })
  },

  onServiceChange(e) {
    const v = e.detail.value
    this.setData({ serviceType: v })
  },

  onTableInput(e) {
    this.setData({ tableNo: e.detail.value })
  },

  onCouponChange(e) {
    const idx = parseInt(e.detail.value, 10) || 0
    this.setData({ couponIndex: idx })
    this.recomputeBill()
  },

  onRemarkInput(e) {
    this.setData({ remark: e.detail.value })
  },

  onNameInput(e) {
    this.setData({ name: e.detail.value })
  },

  onPhoneInput(e) {
    this.setData({ phone: e.detail.value })
  },

  goMarketing() {
    wx.navigateTo({ url: '/pages/marketing/marketing' })
  },

  onSubmit() {
    const {
      name,
      phone,
      lines,
      remark,
      serviceType,
      tableNo,
      couponIndex,
      pickupAddr
    } = this.data
    if (!name.trim()) {
      wx.showToast({ title: '请填写联系人', icon: 'none' })
      return
    }
    if (!/^1\d{10}$/.test(phone.trim())) {
      wx.showToast({ title: '请填写正确手机号', icon: 'none' })
      return
    }
    if (serviceType === 'dine') {
      const t = (tableNo || '').trim()
      if (!/^\d{1,2}$/.test(t) || parseInt(t, 10) < 1 || parseInt(t, 10) > 99) {
        wx.showToast({ title: '请填写桌号 1–99', icon: 'none' })
        return
      }
    }

    const cleanLines = lines.map(({ dishId, name, price, qty }) => ({ dishId, name, price, qty }))
    const m = computeMarketing(cleanLines)
    const goodsYuan = m.goods0
    const afterMarketing = Math.max(0, goodsYuan - m.totalMarketingYuan)
    const coupon = COUPONS[couponIndex] || COUPONS[0]
    let couponDiscount = 0
    if (coupon.id && afterMarketing >= coupon.minYuan) couponDiscount = coupon.minus
    const payYuan = Math.max(0, afterMarketing - couponDiscount)

    const serviceLabel =
      serviceType === 'dine' ? `堂食 · ${(tableNo || '').trim()} 号桌` : '门店自提'

    const marketingDetails = m.detailRows.map((r) => ({
      campaignId: r.campaignId,
      campaignTitle: r.campaignTitle,
      label: r.label,
      amountYuan: r.amountYuan
    }))

    const order = {
      id: `ORD${Date.now()}`,
      createdAt: Date.now(),
      status: '待取餐',
      customer: { name: name.trim(), phone: phone.trim() },
      remark: remark.trim(),
      serviceType,
      serviceLabel,
      tableNo: serviceType === 'dine' ? (tableNo || '').trim() : '',
      pickupAddr: serviceType === 'pickup' ? pickupAddr : '',
      address: serviceLabel,
      lines: cleanLines,
      goodsYuan,
      marketingDiscountYuan: m.totalMarketingYuan,
      marketingDetails,
      couponDiscountYuan: couponDiscount,
      discountYuan: couponDiscount,
      couponId: couponDiscount > 0 ? coupon.id : '',
      couponTitle: couponDiscount > 0 ? coupon.title : '',
      payYuan,
      totalYuan: payYuan
    }

    recordEarnForOrder(order)

    const orders = readOrders()
    orders.unshift(order)
    writeOrders(orders)
    writeCart([])
    recordFromOrderLines(cleanLines)

    const earned = order.pointsEarned || 0
    wx.showToast({
      title: earned > 0 ? `下单成功 +${earned}积分` : '下单成功',
      icon: 'success'
    })
    setTimeout(() => {
      wx.switchTab({ url: '/pages/orders/orders' })
    }, 600)
  }
})
