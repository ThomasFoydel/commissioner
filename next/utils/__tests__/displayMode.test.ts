import { getDisplayModePath } from '../displayMode'

describe('display mode paths', () => {
  it.each([
    ['/commissions', '/terminal/commissions/page/1'],
    [
      '/commissions?sort=reward&direction=desc&perPage=20&page=3',
      '/terminal/commissions/page/3?sort=reward&direction=desc&perPage=20',
    ],
    ['/terminalized', '/terminal'],
    ['/commission/commission-1', '/terminal/commissions/commission-1'],
    ['/commission/commission-1/entries', '/terminal/commissions/commission-1/entries/page/1'],
    ['/commission/commission-1/entries/extra', '/terminal'],
    ['/entry/entry-1/extra', '/terminal'],
    ['/create/extra', '/terminal'],
    ['/entry/entry-1', '/terminal/entries/entry-1'],
    ['/user/alice', '/terminal/users/alice'],
    ['/user/alice/commissions', '/terminal/users/alice/commissions/page/1'],
    ['/user/alice/entries', '/terminal/users/alice/entries/page/1'],
    ['/user/alice/votes', '/terminal/users/alice'],
    ['/create', '/terminal/commissions/create/prompt'],
  ])('maps graphical route %s to terminal route', (source, expected) => {
    expect(getDisplayModePath(source)).toBe(expected)
  })

  it.each([
    ['/terminal', '/commissions'],
    ['/terminalized', '/terminal'],
    ['/terminal/commissions/page/2', '/commissions?page=2'],
    [
      '/terminal/commissions/page/3?sort=reward&direction=desc&perPage=20',
      '/commissions?sort=reward&direction=desc&perPage=20&page=3',
    ],
    ['/terminal/commissions/commission-1', '/commission/commission-1'],
    [
      '/terminal/commissions/commission-1/entries/page/2',
      '/commission/commission-1/entries?page=2',
    ],
    ['/terminal/entries/entry-1', '/entry/entry-1'],
    ['/terminal/users/alice', '/user/alice'],
    ['/terminal/users/alice/commissions/page/2', '/user/alice/commissions?page=2'],
    ['/terminal/users/alice/entries/page/2', '/user/alice/entries?page=2'],
    ['/terminal/commissions/create/confirm', '/create'],
    [
      '/terminal/commissions/commission-1/entries/create/content',
      '/commission/commission-1/entries',
    ],
    ['/terminal/commissions/commission-1/reward', '/commission/commission-1'],
    ['/terminal/entries/entry-1/vote/confirm', '/entry/entry-1'],
  ])('maps terminal route %s to graphical route', (source, expected) => {
    expect(getDisplayModePath(source)).toBe(expected)
  })
})
