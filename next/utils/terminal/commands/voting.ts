import { Signer } from 'ethers'
import { parseEther } from 'ethers/lib/utils'

import { getCommissionContract } from './commissionContract'
import { isPositiveFiniteAmount } from './ethAmount'
import { getTransactionErrorMessage } from './transactionErrors'

type PrintLine = (content: string) => void
type SetLoading = (value: boolean) => void

export const handleVoteInput = (
  amount: string,
  entry: Entry,
  printLine: PrintLine,
  setVoteAmount: (amount: string) => void
) => {
  try {
    if (!isPositiveFiniteAmount(amount)) {
      printLine('invalid vote amount. enter a positive ETH amount.')
      return false
    }
    parseEther(amount)
  } catch {
    printLine('invalid vote amount. please try again.')
    return false
  }

  setVoteAmount(amount)
  printLine(`selected vote amount: ${amount} eth`)
  printLine(`selected entry id: ${entry.id}`)
  return true
}

export const handleVote = async (
  amount: string,
  entry: Entry,
  printLine: PrintLine,
  signer: Signer,
  commission: Commission,
  loading: SetLoading
) => {
  if (!isPositiveFiniteAmount(amount)) {
    printLine('invalid vote amount. please try again.')
    return false
  }

  try {
    const options = { value: parseEther(amount).toString() }
    const commissionFactory = getCommissionContract(commission.id, signer)
    loading(true)
    printLine('processing vote...')
    const tx = await commissionFactory.vote(entry.author.id, options)
    printLine(`transaction hash: ${tx.hash}`)
    const receipt = await tx.wait()
    if (!receipt) {
      printLine('transaction failed: no receipt received.')
      return false
    }
    printLine(`vote successful. transaction hash: ${tx.hash}`)
    return true
  } catch (err) {
    printLine(getTransactionErrorMessage(err, 'transaction failed'))
    return false
  } finally {
    loading(false)
  }
}

export const handleStartVote = (
  page: string,
  printLine: PrintLine,
  selectedEntry: Entry,
  account: string,
  navigate: () => void
) => {
  if (page !== 'entry-details') return printLine("first you must navigate to an entry's details")
  if (!selectedEntry) return printLine('no entry selected')
  if (selectedEntry?.author?.id === account?.toLocaleLowerCase())
    return printLine('error: you cant vote for your own entry')

  navigate()
}

export const handleVoteAmount = (
  selectedEntry: Entry,
  printLine: PrintLine,
  command: string,
  setVoteAmount: (amount: string) => void,
  navigate: () => void
) => {
  if (!selectedEntry) return printLine('no entry selected')
  const proceed = handleVoteInput(command, selectedEntry, printLine, setVoteAmount)
  if (proceed) navigate()
}

export const handleConfirmVote = async (
  command: string,
  selectedEntry: Entry,
  selectedCommission: Commission,
  printLine: PrintLine,
  signer: Signer,
  voteAmount: string,
  loading: SetLoading,
  refetchAndDisplayEntryDetails: () => Promise<void>
) => {
  if (command === 'yes') {
    if (!selectedEntry || !selectedCommission)
      return printLine('error: no entry/commission selected')
    if (!signer) return printLine('error: metamask not connected')
    const succeeded = await handleVote(
      String(voteAmount),
      selectedEntry,
      printLine,
      signer,
      selectedCommission,
      loading
    )
    if (succeeded) await refetchAndDisplayEntryDetails()
  } else {
    printLine('okay. what would you like to do?')
  }
}
