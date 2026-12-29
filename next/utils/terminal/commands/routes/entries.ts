import { ParsedCommand, TerminalCommand } from '../../commandTypes'

export const entryListCommands: TerminalCommand[] = [
  {
    name: 'sort',
    description: 'Sort entries',
    acceptsArgs: true,
    execute: async (command: ParsedCommand, context) => {
      await context.entriesSort(command.args.join(' '))
    },
  },
  {
    name: 'direction',
    description: 'Set sort direction',
    acceptsArgs: true,
    execute: async (command, context) => {
      await context.entriesDirection(command.args.join(' '))
    },
  },
  {
    name: 'next',
    description: 'Next page',
    execute: async (_command, context) => {
      await context.entriesNextPage()
    },
  },
  {
    name: 'back',
    description: 'Previous page',
    execute: async (_command, context) => {
      await context.entriesBackPage()
    },
  },
  {
    name: 'page',
    description: 'Go to page',
    acceptsArgs: true,
    execute: async (command, context) => {
      await context.entriesPageSelect(Number(command.args[0]) - 1)
    },
  },
]
