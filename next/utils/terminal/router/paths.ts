import { TerminalRoute } from './types'

const pagePath = (page?: number) =>
  `/page/${Number.isSafeInteger(page) && Number(page) > 0 ? page : 1}`

const withSort = (
  path: string,
  route: {
    sort?: string
    direction?: string
    perPage?: number
    search?: string
    searchField?: string
  }
) => {
  const params = new URLSearchParams()
  if (route.sort) params.set('sort', route.sort)
  if (route.direction) params.set('direction', route.direction)
  if (route.perPage && route.perPage !== 5) params.set('perPage', String(route.perPage))
  if (route.search) params.set('search', route.search)
  if (route.searchField) params.set('searchField', route.searchField)
  const query = params.toString()
  return query ? `${path}?${query}` : path
}

export const routeToPath = (route: TerminalRoute): string => {
  switch (route.name) {
    case 'home':
      return '/terminal'
    case 'commissions': {
      const base = route.userId
        ? `/terminal/users/${encodeURIComponent(route.userId)}/commissions`
        : '/terminal/commissions'
      return withSort(`${base}${pagePath(route.page)}`, route)
    }
    case 'commission':
      return `/terminal/commissions/${encodeURIComponent(route.commissionId)}`
    case 'entries':
      return withSort(
        `/terminal/commissions/${encodeURIComponent(route.commissionId)}/entries${pagePath(route.page)}`,
        route
      )
    case 'entry':
      return `/terminal/entries/${encodeURIComponent(route.entryId)}`
    case 'profile':
      return `/terminal/users/${encodeURIComponent(route.userId)}`
    case 'workflow':
      switch (route.workflow) {
        case 'commission-search':
          return route.userId
            ? `/terminal/users/${encodeURIComponent(route.userId)}/commissions/search`
            : '/terminal/commissions/search'
        case 'commission-prompt':
          return '/terminal/commissions/create/prompt'
        case 'commission-reward':
          return '/terminal/commissions/create/reward'
        case 'commission-min-time':
          return '/terminal/commissions/create/min-time'
        case 'commission-confirm':
          return '/terminal/commissions/create/confirm'
        case 'entry-content':
          return `/terminal/commissions/${encodeURIComponent(route.commissionId)}/entries/create/content`
        case 'entry-confirm':
          return `/terminal/commissions/${encodeURIComponent(route.commissionId)}/entries/create/confirm`
        case 'add-reward':
          return `/terminal/commissions/${encodeURIComponent(route.commissionId)}/reward`
        case 'tip-winner':
          return `/terminal/commissions/${encodeURIComponent(route.commissionId)}/tip/winner`
        case 'tip-commissioner':
          return `/terminal/commissions/${encodeURIComponent(route.commissionId)}/tip/commissioner`
        case 'vote-amount':
          return `/terminal/entries/${encodeURIComponent(route.entryId)}/vote/amount`
        case 'vote-confirm':
          return `/terminal/entries/${encodeURIComponent(route.entryId)}/vote/confirm`
      }
    case 'user-entries':
      return withSort(
        `/terminal/users/${encodeURIComponent(route.userId)}/entries${pagePath(route.page)}`,
        route
      )
  }
}

export const pathToRoute = (url: string): TerminalRoute | null => {
  let parsed: URL
  let parts: string[]

  try {
    parsed = new URL(url, 'http://localhost')
    parts = parsed.pathname.split('/').filter(Boolean).map(decodeURIComponent)
  } catch {
    return null
  }

  if (parts[0] !== 'terminal') return null
  const workflowRoutes: Record<string, TerminalRoute> = {
    'commissions/search': { name: 'workflow', workflow: 'commission-search' },
    'commissions/create/prompt': { name: 'workflow', workflow: 'commission-prompt' },
    'commissions/create/reward': { name: 'workflow', workflow: 'commission-reward' },
    'commissions/create/min-time': { name: 'workflow', workflow: 'commission-min-time' },
    'commissions/create/confirm': { name: 'workflow', workflow: 'commission-confirm' },
  }
  const workflowPath = parts.slice(1).join('/')
  if (workflowRoutes[workflowPath]) return workflowRoutes[workflowPath]
  const params = parsed.searchParams
  const pageFrom = (index: number) => {
    const value = parts[index + 1]
    if (parts[index] !== 'page' || !value || !/^[1-9]\d*$/.test(value)) return null
    const page = Number(value)
    return Number.isSafeInteger(page) ? page : null
  }
  const listOptions = (page: number) => {
    const perPage = Number(params.get('perPage'))
    return {
      page,
      sort: params.get('sort') || undefined,
      direction: params.get('direction') || undefined,
      perPage: [5, 10, 20].includes(perPage) ? perPage : undefined,
      search: params.get('search') || undefined,
      searchField: (['prompt', 'id', 'address'].includes(params.get('searchField') || '')
        ? params.get('searchField')
        : undefined) as 'prompt' | 'id' | 'address' | undefined,
    }
  }

  if (parts.length === 1) return { name: 'home' }

  if (parts[1] === 'commissions' && parts[2] === 'page' && parts.length === 4) {
    const page = pageFrom(2)
    return page ? { name: 'commissions', ...listOptions(page) } : null
  }
  if (parts[1] === 'commissions' && parts.length === 4 && parts[3] === 'reward')
    return { name: 'workflow', workflow: 'add-reward', commissionId: parts[2] }
  if (parts[1] === 'commissions' && parts.length === 5 && parts[3] === 'tip')
    return parts[4] === 'winner' || parts[4] === 'commissioner'
      ? {
          name: 'workflow',
          workflow: parts[4] === 'winner' ? 'tip-winner' : 'tip-commissioner',
          commissionId: parts[2],
        }
      : null
  if (parts[1] === 'commissions' && parts.length === 3)
    return { name: 'commission', commissionId: parts[2] }
  if (parts[1] === 'entries' && parts.length === 5 && parts[3] === 'vote')
    return parts[4] === 'amount' || parts[4] === 'confirm'
      ? {
          name: 'workflow',
          workflow: parts[4] === 'amount' ? 'vote-amount' : 'vote-confirm',
          entryId: parts[2],
        }
      : null
  if (
    parts[1] === 'commissions' &&
    parts.length === 6 &&
    parts[3] === 'entries' &&
    parts[4] === 'create' &&
    (parts[5] === 'content' || parts[5] === 'confirm')
  )
    return {
      name: 'workflow',
      workflow: parts[5] === 'content' ? 'entry-content' : 'entry-confirm',
      commissionId: parts[2],
    }
  if (parts[1] === 'commissions' && parts.length === 6 && parts[3] === 'entries') {
    const page = pageFrom(4)
    return page ? { name: 'entries', commissionId: parts[2], ...listOptions(page) } : null
  }
  if (parts[1] === 'entries' && parts.length === 3) return { name: 'entry', entryId: parts[2] }
  if (
    parts[1] === 'users' &&
    parts.length === 5 &&
    parts[3] === 'commissions' &&
    parts[4] === 'search'
  )
    return { name: 'workflow', workflow: 'commission-search', userId: parts[2] }
  if (parts[1] === 'users' && parts.length === 3) return { name: 'profile', userId: parts[2] }
  if (parts[1] === 'users' && parts.length === 6 && parts[3] === 'commissions') {
    const page = pageFrom(4)
    return page ? { name: 'commissions', userId: parts[2], ...listOptions(page) } : null
  }
  if (parts[1] === 'users' && parts.length === 6 && parts[3] === 'entries') {
    const page = pageFrom(4)
    return page ? { name: 'user-entries', userId: parts[2], ...listOptions(page) } : null
  }

  return null
}

export const isSameRoute = (first: TerminalRoute, second: TerminalRoute): boolean =>
  routeToPath(first) === routeToPath(second)

export const getRouteTitle = (route: TerminalRoute): string => {
  switch (route.name) {
    case 'home':
      return 'home'
    case 'commissions':
      return route.userId ? 'user commissions' : 'commissions'
    case 'commission':
      return 'commission details'
    case 'entries':
      return 'entries'
    case 'entry':
      return 'entry details'
    case 'profile':
      return 'profile'
    case 'workflow':
      return route.workflow.replace(/-/g, ' ')
    case 'user-entries':
      return 'user entries'
  }
}

export const getRouteScreen = (route: TerminalRoute): string => {
  if (route.name === 'home') return 'home'
  if (route.name === 'commissions') return route.userId ? 'user-commissions' : 'commissions'
  if (route.name === 'commission') return 'details'
  if (route.name === 'entries') return 'entries'
  if (route.name === 'entry') return 'entry-details'
  if (route.name === 'profile') return 'profile'
  if (route.name === 'user-entries') return 'user-entries'

  const workflowScreens = {
    'commission-prompt': 'input-prompt',
    'commission-reward': 'input-reward',
    'commission-min-time': 'input-mintime',
    'commission-confirm': 'create-commission',
    'entry-content': 'input-entry',
    'entry-confirm': 'confirm-entry',
    'vote-amount': 'vote-input',
    'vote-confirm': 'vote',
    'add-reward': 'add-reward',
    'tip-winner': 'tip-winner',
    'tip-commissioner': 'tip-commissioner',
  } as const

  return workflowScreens[route.workflow]
}
