import { TerminalCommand } from '../../commandTypes'

export const profileCommands: TerminalCommand[] = [
  {
    name: 'user commissions',
    description: 'View the user commissions',
    execute: async (_command, context) => {
      const user = context.stateVals.selectedUser
      if (user) await context.displayUserCommissions(user)
    },
  },
  {
    name: 'user entries',
    description: 'View the user entries',
    execute: async (_command, context) => {
      await context.viewEntries()
    },
  },
  {
    name: 'view commissioner',
    description: 'View the commissioner profile',
    execute: async (_command, context) => {
      const commission = context.stateVals.selectedCommission
      if (commission) await context.displayUserProfile(commission.commissioner.id)
    },
  },
]
