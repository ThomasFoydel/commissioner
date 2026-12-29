import { TerminalCommand } from '../../commandTypes'

export const homeCommands: TerminalCommand[] = [
  {
    name: 'commissions',
    description: 'View all commissions',
    execute: async (_command, context) => {
      await context.commissionsPageSelect(0)
    },
  },
  {
    name: 'profile',
    description: 'View your profile',
    execute: async (_command, context) => {
      await context.displayUserProfile()
    },
  },
]
