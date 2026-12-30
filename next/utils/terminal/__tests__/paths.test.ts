import {
  getRouteScreen,
  getRouteTitle,
  isSameRoute,
  pathToRoute,
  routeToPath,
} from '../router/paths'
import { TerminalRoute } from '../router/types'

describe('terminal route paths', () => {
  it('maps the home route to the terminal root', () => {
    expect(routeToPath({ name: 'home' })).toBe('/terminal')
    expect(pathToRoute('/terminal')).toEqual({ name: 'home' })
  })

  it('serializes and parses paginated commission routes', () => {
    const route: TerminalRoute = {
      name: 'commissions',
      page: 3,
      sort: 'reward',
      direction: 'desc',
    }

    expect(pathToRoute(routeToPath(route))).toEqual(route)
  })

  it('serializes and parses commission entry routes', () => {
    const route: TerminalRoute = {
      name: 'entries',
      commissionId: 'commission-123',
      page: 2,
      sort: 'votes',
      direction: 'asc',
    }

    expect(pathToRoute(routeToPath(route))).toEqual(route)
  })

  it('encodes and decodes identifiers containing reserved characters', () => {
    const route: TerminalRoute = { name: 'profile', userId: 'user/name' }

    expect(routeToPath(route)).toBe('/terminal/users/user%2Fname')
    expect(pathToRoute(routeToPath(route))).toEqual(route)
  })

  it.each([
    ['commission-prompt', '/terminal/commissions/create/prompt'],
    ['commission-reward', '/terminal/commissions/create/reward'],
    ['commission-min-time', '/terminal/commissions/create/min-time'],
    ['commission-confirm', '/terminal/commissions/create/confirm'],
  ] as const)('round-trips the %s workflow', (workflow, path) => {
    const route: TerminalRoute = { name: 'workflow', workflow }

    expect(routeToPath(route)).toBe(path)
    expect(pathToRoute(path)).toEqual(route)
  })

  it('rejects malformed and unrelated paths', () => {
    expect(pathToRoute('/other/commissions')).toBeNull()
    expect(pathToRoute('/terminal/commissions/page/0')).toBeNull()
    expect(pathToRoute('/terminal/commissions/page/not-a-number')).toBeNull()
    expect(pathToRoute('/terminal/%E0%A4%A')).toBeNull()
  })

  it('compares routes using their resulting paths', () => {
    expect(isSameRoute({ name: 'home' }, { name: 'home' })).toBe(true)
    expect(isSameRoute({ name: 'home' }, { name: 'profile', userId: 'alice' })).toBe(false)
  })

  it('provides route titles and screen identifiers', () => {
    expect(getRouteTitle({ name: 'workflow', workflow: 'vote-confirm', entryId: 'entry-1' })).toBe(
      'vote confirm'
    )
    expect(getRouteScreen({ name: 'workflow', workflow: 'vote-confirm', entryId: 'entry-1' })).toBe(
      'vote'
    )
    expect(getRouteTitle({ name: 'profile', userId: 'alice' })).toBe('profile')
    expect(getRouteScreen({ name: 'profile', userId: 'alice' })).toBe('profile')
  })
})
