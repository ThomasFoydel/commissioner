import { ParsedCommand, TerminalCommand } from '../../commandTypes'

export const commissionListCommands: TerminalCommand[] = [
  {
    name: 'commissions',
    description: 'Return to the first commissions page',
    execute: async (_command, context) => {
      await context.commissionsPageSelect(0)
    },
  },
  {
    name: 'search',
    description: 'Search commission prompts, IDs, and commissioner addresses',
    acceptsArgs: true,
    execute: async (command, context) => {
      if (!command.args.length) {
        context.navigateWorkflow('commission-search')
        return
      }
      const field = ['prompt', 'id', 'address'].includes(command.args[0].toLowerCase())
        ? (command.args[0].toLowerCase() as 'prompt' | 'id' | 'address')
        : undefined
      await context.searchCommissions(command.args.slice(field ? 1 : 0).join(' '), field)
    },
  },
  {
    name: 'sort',
    description: 'Sort commissions',
    acceptsArgs: true,
    execute: async (command: ParsedCommand, context) => {
      await context.sortCommissions(command.raw)
    },
  },
  {
    name: 'direction',
    description: 'Set sort direction',
    acceptsArgs: true,
    execute: async (command, context) => {
      await context.commissionsDirection(command.args.join(' '))
    },
  },
  {
    name: 'next',
    description: 'Next page',
    execute: async (_command, context) => {
      await context.commissionsNext()
    },
  },
  {
    name: 'back',
    description: 'Previous page',
    execute: async (_command, context) => {
      await context.commissionsBack()
    },
  },
  {
    name: 'page',
    description: 'Go to page',
    acceptsArgs: true,
    execute: async (command, context) => {
      await context.commissionsPageSelect(Number(command.args[0]) - 1)
    },
  },
  {
    name: 'details',
    description: 'Open commission by index',
    acceptsArgs: true,
    execute: async (command, context) => {
      await context.commissionDetails(Number(command.args[0]))
    },
  },
]
