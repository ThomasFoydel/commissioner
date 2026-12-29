import { JsonRpcSigner } from '@ethersproject/providers'

import { handleConfirmVote, handleStartVote, handleVoteAmount } from './commands'
import { TerminalRoute } from './router/types'

interface VotingWorkflowOptions {
  route: TerminalRoute
  selectedEntry?: Entry
  selectedCommission?: Commission
  account?: string
  signer: JsonRpcSigner | null
  voteAmount?: string
  setVoteAmount: (amount: string | undefined) => void
  printLine: (content: string) => void
  loading: (value: boolean) => void
  refetchAndDisplayEntryDetails: (pollForVoteChange?: boolean) => Promise<void>
  navigateWorkflow: (workflow: 'vote-amount' | 'vote-confirm') => void
}

export const useVotingWorkflow = ({
  route,
  selectedEntry,
  selectedCommission,
  account,
  signer,
  voteAmount,
  setVoteAmount,
  printLine,
  loading,
  refetchAndDisplayEntryDetails,
  navigateWorkflow,
}: VotingWorkflowOptions) => {
  const startVote = () =>
    handleStartVote(
      route.name === 'entry' ? 'entry-details' : '',
      printLine,
      selectedEntry,
      account,
      () => navigateWorkflow('vote-amount')
    )

  const voteAmountInput = (command: string) =>
    handleVoteAmount(selectedEntry, printLine, command, setVoteAmount, () =>
      navigateWorkflow('vote-confirm')
    )

  const confirmVoteInput = (command: string) => {
    if (command.trim().toLowerCase() === 'yes' && !voteAmount) {
      printLine('vote amount is missing. please enter it again.')
      navigateWorkflow('vote-amount')
      return
    }
    return handleConfirmVote(
      command,
      selectedEntry,
      selectedCommission,
      printLine,
      signer,
      voteAmount,
      loading,
      refetchAndDisplayEntryDetails
    )
  }

  return { startVote, voteAmountInput, confirmVoteInput }
}
