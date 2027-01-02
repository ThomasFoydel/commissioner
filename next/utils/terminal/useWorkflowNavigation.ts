import { TerminalRoute } from './router/types'

type Workflow = Extract<TerminalRoute, { name: 'workflow' }>['workflow']

interface WorkflowNavigationOptions {
  route: TerminalRoute
  selectedCommissionId?: string
  selectedEntryId?: string
  navigate: (route: TerminalRoute) => void
  printLine: (content: string) => void
  resetCommission: () => void
  resetEntry: () => void
  resetVote: () => void
}

export const useWorkflowNavigation = ({
  route,
  selectedCommissionId,
  selectedEntryId,
  navigate,
  printLine,
  resetCommission,
  resetEntry,
  resetVote,
}: WorkflowNavigationOptions) => {
  const navigateWorkflow = (workflow: Workflow) => {
    if (route.name !== 'workflow') {
      if (workflow === 'commission-prompt') resetCommission()
      if (workflow === 'entry-content') resetEntry()
      if (workflow === 'vote-amount') resetVote()
    }

    const commissionId =
      route.name === 'workflow' && 'commissionId' in route
        ? route.commissionId
        : selectedCommissionId
    const entryId =
      route.name === 'workflow' && 'entryId' in route ? route.entryId : selectedEntryId

    switch (workflow) {
      case 'commission-search':
        navigate({
          name: 'workflow',
          workflow,
          userId: route.name === 'commissions' ? route.userId : undefined,
        })
        return
      case 'commission-prompt':
      case 'commission-reward':
      case 'commission-min-time':
      case 'commission-confirm':
        navigate({ name: 'workflow', workflow })
        return
      case 'entry-content':
      case 'entry-confirm':
      case 'add-reward':
      case 'tip-winner':
      case 'tip-commissioner':
        if (!commissionId) {
          printLine('error: no commission selected')
          return
        }
        navigate({ name: 'workflow', workflow, commissionId })
        return
      case 'vote-amount':
      case 'vote-confirm':
        if (!entryId) {
          printLine('error: no entry selected')
          return
        }
        navigate({ name: 'workflow', workflow, entryId })
        return
    }
  }

  return navigateWorkflow
}
