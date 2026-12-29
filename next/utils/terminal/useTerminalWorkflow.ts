import { JsonRpcSigner } from '@ethersproject/providers'
import { Contract } from 'ethers'
import { useState } from 'react'

import { TerminalRoute } from './router/types'
import { useCommissionWorkflow } from './useCommissionWorkflow'
import { useEntryWorkflow } from './useEntryWorkflow'
import { useVotingWorkflow } from './useVotingWorkflow'
import { useWorkflowNavigation } from './useWorkflowNavigation'

interface TerminalWorkflowOptions {
  route: TerminalRoute
  selectedCommissionId?: string
  selectedEntryId?: string
  selectedEntry?: Entry
  selectedCommission?: Commission
  account?: string
  signer: JsonRpcSigner | null
  navigate: (route: TerminalRoute) => void
  printLine: (content: string) => void
  loading: (value: boolean) => void
  refetchAndDisplayEntryDetails: (pollForVoteChange?: boolean) => Promise<void>
  refetchAndDisplayCommission: () => Promise<void>
  clear: () => void
  factoryContract: Contract | null
  isConnected: boolean
  home: () => void
  displayCommissionDetailsById: (id: string) => Promise<unknown> | unknown
}

export const useTerminalWorkflow = ({
  route,
  selectedCommissionId,
  selectedEntryId,
  selectedEntry,
  selectedCommission,
  account,
  signer,
  navigate,
  printLine,
  loading,
  refetchAndDisplayEntryDetails,
  refetchAndDisplayCommission,
  clear,
  factoryContract,
  isConnected,
  home,
  displayCommissionDetailsById,
}: TerminalWorkflowOptions) => {
  const [voteAmount, setVoteAmount] = useState<string>()
  const [entryPath, setEntryPath] = useState('')
  const [promptPath, setPromptPath] = useState('')
  const [reward, setReward] = useState('0')
  const [minTime, setMinTime] = useState('0')

  const navigateWorkflow = useWorkflowNavigation({
    route,
    selectedCommissionId,
    selectedEntryId,
    navigate,
    printLine,
    resetCommission: () => {
      setPromptPath('')
      setReward('0')
      setMinTime('0')
    },
    resetEntry: () => setEntryPath(''),
    resetVote: () => setVoteAmount(undefined),
  })

  const commission = useCommissionWorkflow({
    account,
    factoryContract,
    isConnected,
    printLine,
    loading,
    home,
    clear,
    displayCommissionDetailsById,
    navigateWorkflow,
    promptPath,
    reward,
    setReward,
    minTime,
    setMinTime,
  })

  const entry = useEntryWorkflow({
    account,
    selectedCommission,
    signer,
    entryPath,
    printLine,
    loading,
    refetchAndDisplayCommission,
    navigateWorkflow,
  })

  const voting = useVotingWorkflow({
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
  })

  return {
    startVote: voting.startVote,
    voteAmountInput: voting.voteAmountInput,
    confirmVoteInput: voting.confirmVoteInput,
    handleReward: commission.handleReward,
    handleCommissionInput: commission.handleCommissionInput,
    createEntryPage: entry.createEntryPage,
    confirmEntry: entry.confirmEntry,
    handleMinTime: commission.handleMinTime,
    voteAmount,
    setVoteAmount,
    promptPath,
    setPromptPath,
    entryPath,
    setEntryPath,
    reward,
    setReward,
    minTime,
    setMinTime,
    navigateWorkflow,
  }
}
