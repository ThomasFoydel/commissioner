import { JsonRpcSigner } from '@ethersproject/providers'
import { parseEther } from 'ethers/lib/utils'

import { getCommissionContract } from './commissionContract'
import { isPositiveFiniteAmount } from './ethAmount'
import { getTransactionErrorMessage } from './transactionErrors'

type PrintLine = (content: string) => void
type SetLoading = (value: boolean) => void
type RefetchCommission = () => Promise<void>

const handleCommissionPayment = async (
  action: 'add reward' | 'tip winner' | 'tip commissioner',
  method: 'addReward' | 'tipWinner' | 'tipCommissioner',
  commission: Commission,
  input: string,
  printLine: PrintLine,
  loading: SetLoading,
  signer: JsonRpcSigner,
  refetchAndDisplayCommission: RefetchCommission
) => {
  let value: string
  try {
    if (!isPositiveFiniteAmount(input)) {
      printLine(`enter a positive ETH amount for ${action}`)
      return
    }
    value = parseEther(input).toString()
  } catch {
    printLine(`enter a valid ETH amount for ${action}`)
    return
  }

  if (!commission || !signer) {
    printLine('commission or wallet connection is missing')
    return
  }

  loading(true)
  try {
    const commissionContract = getCommissionContract(commission.id, signer)
    printLine('approve in metamask...')
    const tx = await commissionContract[method]({ value })
    printLine(`processing ${action} transaction. transaction hash: ${tx.hash}`)
    const receipt = await tx.wait()
    if (!receipt) {
      printLine(`${action} transaction failed: no receipt received`)
      return
    }
    printLine(`${action} transaction successful`)
    await refetchAndDisplayCommission()
  } catch (err) {
    printLine(getTransactionErrorMessage(err, `${action} transaction failed`))
  } finally {
    loading(false)
  }
}

export const handleAddReward = (
  commission: Commission,
  input: string,
  printLine: PrintLine,
  loading: SetLoading,
  signer: JsonRpcSigner,
  refetchAndDisplayCommission: RefetchCommission
) =>
  handleCommissionPayment(
    'add reward',
    'addReward',
    commission,
    input,
    printLine,
    loading,
    signer,
    refetchAndDisplayCommission
  )

export const handleTipWinner = (
  commission: Commission,
  input: string,
  printLine: PrintLine,
  loading: SetLoading,
  signer: JsonRpcSigner,
  refetchAndDisplayCommission: RefetchCommission
) =>
  handleCommissionPayment(
    'tip winner',
    'tipWinner',
    commission,
    input,
    printLine,
    loading,
    signer,
    refetchAndDisplayCommission
  )

export const handleTipCommissioner = (
  commission: Commission,
  input: string,
  printLine: PrintLine,
  loading: SetLoading,
  signer: JsonRpcSigner,
  refetchAndDisplayCommission: RefetchCommission
) =>
  handleCommissionPayment(
    'tip commissioner',
    'tipCommissioner',
    commission,
    input,
    printLine,
    loading,
    signer,
    refetchAndDisplayCommission
  )

export const handleCancelCommission = async (
  account: string,
  selectedCommission: Commission,
  signer: JsonRpcSigner,
  printLine: PrintLine,
  loading: SetLoading
) => {
  if (!account || !selectedCommission || !signer)
    return printLine('commission or wallet connection is missing')
  if (account.toLowerCase() !== selectedCommission.commissioner.id)
    return printLine('only the commissioner may cancel this')
  if (selectedCommission.entryCount > 0)
    return printLine('cannot cancel commission once entries have been made')

  loading(true)
  try {
    const commissionContract = getCommissionContract(selectedCommission.id, signer)
    printLine('complete transaction in metamask')
    const tx = await commissionContract.cancel()
    printLine(`processing transaction ${tx.hash}...`)
    const receipt = await tx.wait()
    if (!receipt) {
      printLine('transaction failed: no receipt received')
      return
    }
    printLine('transaction successful')
    printLine(`commission ${selectedCommission.id} cancelled`)
  } catch (err) {
    printLine(getTransactionErrorMessage(err, 'transaction error'))
  } finally {
    loading(false)
  }
}

export const handleChooseWinner = async (
  selectedCommission: Commission,
  account: string,
  printLine: PrintLine,
  signer: JsonRpcSigner,
  loading: SetLoading
) => {
  if (!selectedCommission || !signer || !account)
    return printLine('commission or wallet connection is missing')
  if (!selectedCommission.forerunner) return printLine('no forerunner')

  const publicTrigger = account.toLowerCase() !== selectedCommission.commissioner.id
  const secondsPassed = Date.now() / 1000 - Number(selectedCommission.timestamp)
  if (publicTrigger && secondsPassed < 2 * 24 * 60 * 60)
    return printLine('only the commissioner may select winner')
  if (secondsPassed < Number(selectedCommission.minTime))
    return printLine('minimum time has not passed')
  if (selectedCommission.entryCount < 1) return printLine('no entries yet')

  loading(true)
  try {
    const commissionContract = getCommissionContract(selectedCommission.id, signer)
    const triggerFunction = publicTrigger
      ? commissionContract.chooseWinnerPublic
      : commissionContract.chooseWinner
    printLine('complete transaction in metamask')
    const tx = await triggerFunction()
    printLine(`processing transaction... transaction hash: ${tx.hash}`)
    const receipt = await tx.wait()
    if (!receipt) {
      printLine('transaction failed: no receipt received')
      return
    }
    printLine(`\\ntransaction ${tx.hash} successful`)
    printLine(`\\ncommission ${selectedCommission.id} complete`)
    printLine(
      publicTrigger
        ? `\\nthank you for pulling the trigger, user ${account}`
        : `\\nthank you for your commission, user ${account}`
    )
  } catch (err) {
    printLine(getTransactionErrorMessage(err, 'transaction error'))
  } finally {
    loading(false)
  }
}
