import { commissionListCommands } from '../commands/routes/commissions'
import { entryListCommands } from '../commands/routes/entries'
import { homeCommands } from '../commands/routes/home'
import { profileCommands } from '../commands/routes/profiles'
import { TerminalCommand } from '../commandTypes'
import { TerminalRoute } from './types'

export type TerminalRouteKey =
  | 'home'
  | 'commissions'
  | 'user-commissions'
  | 'commission'
  | 'entries'
  | 'entry'
  | 'profile'
  | 'user-entries'
  | 'workflow'

export type RouteCommandRegistry = Partial<Record<TerminalRouteKey, TerminalCommand[]>>

export const routeCommandRegistry: RouteCommandRegistry = {
  home: homeCommands,
  commissions: commissionListCommands,
  'user-commissions': commissionListCommands,
  entries: entryListCommands,
  'user-entries': entryListCommands,
  profile: profileCommands,
  commission: profileCommands.filter((command) => command.name === 'view commissioner'),
}

const routeHelp: Record<TerminalRouteKey, string> = {
  home: 'commands: commissions, create, user (address), entry (id), help, man, about',
  commissions:
    'commands: next, back, sort (field), direction (asc/desc), details (index#), page (page#), return',
  'user-commissions':
    'commands: next, back, sort (field), direction (asc/desc), details (index#), page (page#), return',
  commission:
    'view entries, create entry, cancel, select winner, add reward, tip winner, tip commissioner, view commissioner, ipfs, return',
  entries:
    'next, previous, sort (field), direction (asc/desc), page (page#), create entry, entry details (index#), return',
  entry: 'vote, view author, ipfs, return',
  profile: 'user commissions, user entries, return',
  'user-entries': 'next, previous, sort (field), direction (asc/desc), page (page#), return',
  workflow: 'enter the requested value, return',
}

export const getRouteKey = (route: TerminalRoute): TerminalRouteKey => {
  if (route.name === 'commissions' && route.userId) return 'user-commissions'
  return route.name
}

export const getRouteCommands = (
  route: TerminalRoute,
  registry: RouteCommandRegistry
): TerminalCommand[] => registry[getRouteKey(route)] || []

export const getRouteHelp = (
  route: TerminalRoute,
  account?: string,
  selectedCommission?: Commission
): string => {
  const help = routeHelp[getRouteKey(route)]
  if (
    route.name !== 'commission' ||
    !account ||
    selectedCommission?.commissioner.id !== account.toLowerCase()
  ) {
    return help
  }
  return help.replace('create entry, ', '')
}
