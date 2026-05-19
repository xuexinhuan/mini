const { padZero, formatTime } = require('../miniprogram/utils/time.js')

describe('time.js', () => {
  test('padZero pads single digit', () => {
    expect(padZero(5)).toBe('05')
    expect(padZero(0)).toBe('00')
  })

  test('padZero does not pad double digit', () => {
    expect(padZero(10)).toBe('10')
    expect(padZero(23)).toBe('23')
  })

  test('formatTime produces readable timestamp', () => {
    const ts = new Date(2025, 0, 15, 9, 5).getTime()
    expect(formatTime(ts)).toBe('2025-01-15 09:05')
  })
})
