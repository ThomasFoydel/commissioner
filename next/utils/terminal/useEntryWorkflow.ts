import { JsonRpcSigner } from '@ethersproject/providers'

import { handleConfirmEntry, handleCreateEntryPage } from './commands'
import { TerminalRoute } from './router/types'

interface EntryWorkflowOptions {
  account?: string
  selectedCommission?: Commission
  signer: JsonRpcSigner | null
  entryPath: string
  printLine: (content: string) => void
  loading: (value: boolean) => void
  refetchAndDisplayCommission: () => Promise<void>
  navigateWorkflow: (workflow: Extract<TerminalRoute, { name: 'workflow' }>['workflow']) => void
}

export const useEntryWorkflow = ({
  account,
  selectedCommission,
  signer,
  entryPath,
  printLine,
  loading,
  refetchAndDisplayCommission,
  navigateWorkflow,
}: EntryWorkflowOptions) => {
  const createEntryPage = () =>
    handleCreateEntryPage(account || '', printLine, selectedCommission, () =>
      navigateWorkflow('entry-content')
    )

  const confirmEntry = (command: string) => {
    if (command.trim().toLowerCase() === 'yes' && !entryPath) {
      printLine('entry content is missing. please submit it again.')
      navigateWorkflow('entry-content')
      return
    }
    return handleConfirmEntry(
      command,
      selectedCommission,
      signer,
      account || '',
      entryPath,
      printLine,
      loading,
      refetchAndDisplayCommission
    )
  }

  return { createEntryPage, confirmEntry }
}
