import { TerminalCommand } from '../commandTypes'
import { aboutMessage, manualMessage } from '../messages'

export const globalCommands: TerminalCommand[] = [
  {
    name: 'commissions',
    description: 'View all commissions',
    execute: async (_command, context) => {
      await context.commissionsPageSelect(0)
    },
  },
  {
    name: 'commission',
    description: 'Open a commission by ID',
    acceptsArgs: true,
    execute: async (command, context) => {
      if (!command.args[0]) return context.printLine('commission ID required')
      await context.displayCommissionDetailsById(command.args[0])
    },
  },
  {
    name: 'profile',
    description: 'View a user profile',
    acceptsArgs: true,
    execute: async (command, context) => {
      await context.displayUserProfile(command.args[0])
    },
  },
  {
    name: 'home',
    description: 'Return to the home screen',
    execute: (_command, context) => context.homePage(),
  },
  {
    name: 'return',
    description: 'Return to the previous screen',
    execute: (_command, context) => context.returnToPreviousPage(),
  },
  {
    name: 'forward',
    description: 'Go forward to the next screen',
    execute: (_command, context) => context.forwardPage(),
  },
  {
    name: 'clear',
    aliases: ['c'],
    description: 'Clear the terminal',
    execute: (_command, context) => context.clear(),
  },
  {
    name: 'current page',
    description: 'Show the current terminal page',
    execute: (_command, context) => context.printLine(context.page),
  },
  {
    name: 'about',
    description: 'Show information about Commissioner',
    execute: (_command, context) => context.printLine(aboutMessage),
  },
  {
    name: 'man',
    description: 'Show the terminal manual',
    execute: (_command, context) => context.printLine(manualMessage),
  },
]
