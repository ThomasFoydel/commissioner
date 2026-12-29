import { Contract } from 'ethers'

import { handleCreateCommission, handleMinTimeInput, handleRewardInput } from './commands'

interface CommissionWorkflowOptions {
  account?: string
  factoryContract: Contract | null
  isConnected: boolean
  printLine: (content: string) => void
  loading: (value: boolean) => void
  home: () => void
  clear: () => void
  displayCommissionDetailsById: (id: string) => Promise<unknown> | unknown
  promptPath: string
  reward: string
  setReward: (value: string) => void
  minTime: string
  setMinTime: (value: string) => void
  navigateWorkflow: (
    workflow: 'commission-prompt' | 'commission-min-time' | 'commission-confirm'
  ) => void
}

export const useCommissionWorkflow = ({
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
}: CommissionWorkflowOptions) => {
  const handleCommissionInput = async (command: string) => {
    if (
      command.trim().toLowerCase() === 'yes' &&
      (!promptPath ||
        Number(reward) <= 0 ||
        !Number.isFinite(Number(reward)) ||
        Number(minTime) < 2 ||
        !Number.isFinite(Number(minTime)))
    ) {
      printLine('commission details are missing. please restart commission creation.')
      navigateWorkflow('commission-prompt')
      return
    }
    if (!isConnected || !account) return printLine('metamask not connected')

    const commissionId = await handleCreateCommission(
      command,
      reward,
      minTime,
      promptPath,
      home,
      loading,
      factoryContract,
      printLine
    )

    if (commissionId) {
      clear()
      try {
        await displayCommissionDetailsById(String(commissionId).toLowerCase())
      } catch (error) {
        printLine(error instanceof Error ? error.message : String(error))
      }
    }
  }

  const handleReward = async (command: string) => {
    const proceed = await handleRewardInput(command, setReward, printLine)
    if (proceed) navigateWorkflow('commission-min-time')
  }

  const handleMinTime = async (command: string) => {
    const proceed = handleMinTimeInput(command, setMinTime, printLine)
    if (proceed) navigateWorkflow('commission-confirm')
  }

  return { handleCommissionInput, handleReward, handleMinTime }
}
