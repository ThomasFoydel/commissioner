import { timeStringFromSeconds } from '../format'

describe('timeStringFromSeconds', () => {
  it('formats a full duration with all units', () => {
    expect(timeStringFromSeconds(93784)).toBe('1d 2h 3m 4s ')
  })

  it('uses absolute values for negative durations', () => {
    expect(timeStringFromSeconds(-60)).toBe('0d 0h 1m 0s ')
  })

  it('formats exact durations without zero-valued units', () => {
    expect(timeStringFromSeconds(93784, false, true)).toBe('1d 2h 3m 4s ')
  })

  it('returns zero seconds for an exact zero duration', () => {
    expect(timeStringFromSeconds(0, false, true)).toBe('0s')
  })

  it('uses singular and plural labels in compact mode', () => {
    expect(timeStringFromSeconds(60, false)).toBe('1 minute')
    expect(timeStringFromSeconds(120, false)).toBe('2 minutes')
    expect(timeStringFromSeconds(3600, false)).toBe('1 hour')
    expect(timeStringFromSeconds(86400, false)).toBe('1 day')
  })
})
