import { pathToRoute } from './terminal/router/paths'

const listParams = (url: URL) => {
  const params = new URLSearchParams(url.searchParams)
  params.delete('page')
  return params
}

const withParams = (path: string, params: URLSearchParams) => {
  const query = params.toString()
  return query ? `${path}?${query}` : path
}

const toTerminalPath = (path: string): string => {
  let url: URL

  try {
    url = new URL(path, 'http://localhost')
  } catch {
    return '/terminal'
  }

  let parts: string[]

  try {
    parts = url.pathname.split('/').filter(Boolean).map(decodeURIComponent)
  } catch {
    return '/terminal'
  }

  const id = (value: string) => encodeURIComponent(value)
  const params = listParams(url)
  const requestedPage = Number(url.searchParams.get('page'))
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1

  if (parts.length === 0 || parts[0] === 'about') return '/terminal'
  if (parts[0] === 'commissions' && parts.length === 1)
    return withParams(`/terminal/commissions/page/${page}`, params)
  if (parts[0] === 'commission' && parts[1] && parts.length === 2)
    return `/terminal/commissions/${id(parts[1])}`
  if (parts[0] === 'commission' && parts[1] && parts[2] === 'entries' && parts.length === 3)
    return withParams(`/terminal/commissions/${id(parts[1])}/entries/page/${page}`, params)
  if (parts[0] === 'entry' && parts[1] && parts.length === 2)
    return `/terminal/entries/${id(parts[1])}`
  if (parts[0] === 'user' && parts[1]) {
    const user = id(parts[1])
    if (parts[2] === 'commissions')
      return withParams(`/terminal/users/${user}/commissions/page/${page}`, params)
    if (parts[2] === 'entries')
      return withParams(`/terminal/users/${user}/entries/page/${page}`, params)
    return `/terminal/users/${user}`
  }
  if (parts[0] === 'create' && parts.length === 1) return '/terminal/commissions/create/prompt'

  return '/terminal'
}

const toGraphicalPath = (path: string): string => {
  const route = pathToRoute(path)
  if (!route) return '/commissions'

  let target = ''
  const params = new URLSearchParams(new URL(path, 'http://localhost').searchParams)
  params.delete('page')
  if (route.name === 'commissions' || route.name === 'entries' || route.name === 'user-entries') {
    if (route.page && route.page !== 1) params.set('page', String(route.page))
    if (route.sort) params.set('sort', route.sort)
    if (route.direction) params.set('direction', route.direction)
    if (route.perPage && route.perPage !== 5) params.set('perPage', String(route.perPage))
  }

  switch (route.name) {
    case 'home':
      target = '/commissions'
      break
    case 'commissions':
      target = route.userId
        ? `/user/${encodeURIComponent(route.userId)}/commissions`
        : '/commissions'
      break
    case 'commission':
      target = `/commission/${encodeURIComponent(route.commissionId)}`
      break
    case 'entries':
      target = `/commission/${encodeURIComponent(route.commissionId)}/entries`
      break
    case 'entry':
      target = `/entry/${encodeURIComponent(route.entryId)}`
      break
    case 'profile':
      target = `/user/${encodeURIComponent(route.userId)}`
      break
    case 'user-entries':
      target = `/user/${encodeURIComponent(route.userId)}/entries`
      break
    case 'workflow':
      switch (route.workflow) {
        case 'commission-prompt':
        case 'commission-reward':
        case 'commission-min-time':
        case 'commission-confirm':
          target = '/create'
          break
        case 'vote-amount':
        case 'vote-confirm':
          target = `/entry/${encodeURIComponent(route.entryId)}`
          break
        case 'entry-content':
        case 'entry-confirm':
          target = `/commission/${encodeURIComponent(route.commissionId)}/entries`
          break
        case 'add-reward':
        case 'tip-winner':
        case 'tip-commissioner':
          target = `/commission/${encodeURIComponent(route.commissionId)}`
          break
      }
  }

  return withParams(target, params)
}

export const getDisplayModePath = (path: string): string => {
  const pathname = path.split(/[?#]/, 1)[0]
  return pathname === '/terminal' || pathname.startsWith('/terminal/')
    ? toGraphicalPath(path)
    : toTerminalPath(path)
}
