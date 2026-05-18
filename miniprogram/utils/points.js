const app = getApp()
const { padZero } = require('./time.js')

const MAX_LEDGER = 80

/** 实付每满 1 元积 1 分（向下取整）；实付 >0 且不足 1 元记 1 分 */
function computeEarnPoints(payYuan) {
  const y = Number(payYuan) || 0
  if (y <= 0) return 0
  const n = Math.floor(y)
  return n < 1 ? 1 : n
}

function readState() {
  try {
    const raw = wx.getStorageSync(app.globalData.pointsKey)
    if (raw && typeof raw.balance === 'number') {
      return {
        balance: raw.balance,
        ledger: Array.isArray(raw.ledger) ? raw.ledger : []
      }
    }
  } catch (e) {}
  return { balance: 0, ledger: [] }
}

function writeState(state) {
  wx.setStorageSync(app.globalData.pointsKey, {
    balance: state.balance,
    ledger: state.ledger
  })
}

function getBalance() {
  return readState().balance
}

function getLedgerWithTime() {
  const d = readState().ledger
  return d.map((row) => ({
    ...row,
    timeText: formatTs(row.ts),
    deltaText: row.delta > 0 ? `+${row.delta}` : `${row.delta}`
  }))
}

function formatTs(ts) {
  const d = new Date(ts)
  return `${d.getMonth() + 1}/${padZero(d.getDate())} ${padZero(d.getHours())}:${padZero(d.getMinutes())}`
}

/**
 * 下单成功后记积分（写账本 + 回写 order.pointsEarned）
 * 同一 orderId 不会重复入账
 */
function recordEarnForOrder(order) {
  if (!order || !order.id) return 0
  const state = readState()
  const existed = state.ledger.find((x) => x.orderId === order.id && x.type === 'earn')
  if (existed) {
    order.pointsEarned = existed.delta
    return order.pointsEarned
  }

  const pay = order.payYuan != null ? order.payYuan : order.totalYuan
  const earned = computeEarnPoints(pay)
  order.pointsEarned = earned
  if (earned <= 0) return 0

  state.balance += earned
  state.ledger.unshift({
    id: `PL${Date.now()}`,
    ts: Date.now(),
    type: 'earn',
    delta: earned,
    balanceAfter: state.balance,
    orderId: order.id,
    title: '消费返积分',
    remark: `实付 ¥${(Number(pay) || 0).toFixed(2)}`
  })
  if (state.ledger.length > MAX_LEDGER) state.ledger.length = MAX_LEDGER
  writeState(state)
  return earned
}

module.exports = {
  computeEarnPoints,
  readState,
  getBalance,
  getLedgerWithTime,
  recordEarnForOrder
}
