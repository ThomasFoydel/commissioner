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

export const getRouteKey = (route: TerminalRoute): TerminalRouteKey => {
  if (route.name === 'commissions' && route.userId) return 'user-commissions'
  return route.name
}

export const getRouteCommands = (
  route: TerminalRoute,
  registry: RouteCommandRegistry
): TerminalCommand[] => registry[getRouteKey(route)] || []
