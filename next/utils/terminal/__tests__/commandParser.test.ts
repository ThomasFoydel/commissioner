import { parseCommand } from '../commandParser'

describe('parseCommand', () => {
  it('normalizes the command name while preserving argument casing', () => {
    expect(parseCommand('  PROFILE Alice  ')).toEqual({
      name: 'profile',
      args: ['Alice'],
      raw: 'PROFILE Alice',
      normalized: 'profile alice',
    })
  })

  it('supports commands without arguments', () => {
    expect(parseCommand('commissions')).toEqual({
      name: 'commissions',
      args: [],
      raw: 'commissions',
      normalized: 'commissions',
    })
  })

  it('handles repeated whitespace between arguments', () => {
    expect(parseCommand('tip   winner   1.5').args).toEqual(['winner', '1.5'])
  })

  it('handles empty input', () => {
    expect(parseCommand('   ')).toEqual({
      name: '',
      args: [],
      raw: '',
      normalized: '',
    })
  })
})
