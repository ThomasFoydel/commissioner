import { JsonRpcSigner } from '@ethersproject/providers'

import {
  handleAddReward,
  handleCancelCommission,
  handleChooseWinner,
  handleTipCommissioner,
  handleTipWinner,
} from './commands'

interface TerminalCommissionActionsOptions {
  account?: string
  selectedCommission?: Commission
  signer: JsonRpcSigner | null
  printLine: (content: string) => void
  loading: (value: boolean) => void
  refetchAndDisplayCommission: () => Promise<void>
}

export const useTerminalCommissionActions = ({
  account,
  selectedCommission,
  signer,
  printLine,
  loading,
  refetchAndDisplayCommission,
}: TerminalCommissionActionsOptions) => ({
  cancelCommission: () =>
    handleCancelCommission(account, selectedCommission, signer, printLine, loading),
  chooseWinner: () => handleChooseWinner(selectedCommission, account, printLine, signer, loading),
  addReward: (input: string) =>
    handleAddReward(
      selectedCommission,
      input,
      printLine,
      loading,
      signer,
      refetchAndDisplayCommission
    ),
  tipWinner: (input: string) =>
    handleTipWinner(
      selectedCommission,
      input,
      printLine,
      loading,
      signer,
      refetchAndDisplayCommission
    ),
  tipCommissioner: (input: string) =>
    handleTipCommissioner(
      selectedCommission,
      input,
      printLine,
      loading,
      signer,
      refetchAndDisplayCommission
    ),
})
