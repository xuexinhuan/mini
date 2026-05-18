const { getBalance, getLedgerWithTime } = require('../../utils/points.js')

Page({
  data: {
    balance: 0,
    ledger: []
  },

  onShow() {
    this.setData({
      balance: getBalance(),
      ledger: getLedgerWithTime()
    })
  }
})
