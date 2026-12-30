import { isPositiveFiniteAmount } from '../commands/ethAmount'

describe('isPositiveFiniteAmount', () => {
  it.each(['1', '0.01', ' 2.5 ', '1e3'])('accepts positive finite amount %s', (amount) => {
    expect(isPositiveFiniteAmount(amount)).toBe(true)
  })

  it.each(['', ' ', '0', '-1', 'NaN', 'Infinity', '-Infinity', 'abc'])(
    'rejects invalid amount %s',
    (amount) => {
      expect(isPositiveFiniteAmount(amount)).toBe(false)
    }
  )
})
