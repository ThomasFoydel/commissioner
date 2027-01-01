import { createCommandRegistry, dispatchCommand } from './commandRegistry'
import { globalCommands } from './commands/global'
import { handleWorkflowCommand } from './commands/routes/workflows'
import { TerminalCommandContext } from './commandTypes'
import { getRouteCommands, getRouteHelp, routeCommandRegistry } from './router/routeCommands'
const globalCommandRegistry = createCommandRegistry(globalCommands)

export const dispatchTerminalCommand = async (command: string, context: TerminalCommandContext) => {
  const { page, printLine, printState, stateVals, route } = context
  const commands = context.canGoForward
    ? globalCommandRegistry
    : Object.fromEntries(
        Object.entries(globalCommandRegistry).filter(([name]) => name !== 'forward')
      )
  const handled = await dispatchCommand(command, commands, context)
  if (handled) return

  const routeHandled = await dispatchCommand(
    command,
    createCommandRegistry(getRouteCommands(route, routeCommandRegistry)),
    context
  )
  if (routeHandled) return

  const normalized = command.toLowerCase().trim()
  if (normalized === 'ipfs' && route.name === 'commission') {
    const path = stateVals.selectedCommission?.prompt
    if (path) context.openIpfs(path)
    else printLine('no commission content available')
    return
  }
  if (normalized === 'ipfs' && route.name === 'entry') {
    const path = stateVals.selectedEntry?.ipfsPath
    if (path) context.openIpfs(path)
    else printLine('no entry content available')
    return
  }

  if (normalized === 'commands' || normalized === 'help') {
    printLine(
      `${page} page commands: ${getRouteHelp(route, stateVals.account as string | undefined, stateVals.selectedCommission)}${context.canGoForward ? ', forward' : ''}`
    )
    return
  }
  if (normalized.startsWith('state')) {
    const field = command.split('state ')[1]
    if (!field) {
      printLine('invalid state field')
      return
    }
    if (field === 'all') {
      printState()
      return
    }
    const value = stateVals[field]
    printLine(`${field} state value: ${String(value)}`)
    return
  }

  if (await handleWorkflowCommand(command, route, context)) return
  printLine(`command "${command}" not recognized`)
}
