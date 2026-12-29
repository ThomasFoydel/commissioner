import { Contract } from 'ethers'
import { parseEther } from 'ethers/lib/utils'

import { uploadTextToIpfs } from '../../ipfs/client'
import { isPositiveFiniteAmount } from './ethAmount'
import { getTransactionErrorMessage } from './transactionErrors'

type PrintLine = (content: string) => void
type SetLoading = (value: boolean) => void

export const createCommissionIPFS = async (content: string, error: (error: unknown) => void) => {
  let path = ''
  try {
    path = await uploadTextToIpfs(content)
  } catch (err) {
    error(err)
  }
  return path || ''
}

export const handleIPFSInput = async (
  command: string,
  printLine: PrintLine,
  setPath: (path: string) => void,
  loading: SetLoading
) => {
  printLine('uploading your content to ipfs...')
  loading(true)
  try {
    const handleIPFSError = (err: unknown) => console.log('handleIPFSError: ', err)
    const ipfsPath = await createCommissionIPFS(command, handleIPFSError)
    if (!ipfsPath) {
      printLine('IPFS upload failed...')
      return false
    }

    setPath(ipfsPath)
    printLine('ipfs content uploaded. path:')
    printLine(ipfsPath)
    return true
  } finally {
    loading(false)
  }
}

export const handleRewardInput = (
  reward: string,
  setReward: (reward: string) => void,
  printLine: PrintLine
) => {
  if (!isPositiveFiniteAmount(reward)) {
    printLine('invalid entry. please enter a positive initial reward.')
    return false
  }

  try {
    parseEther(reward)
  } catch {
    printLine('invalid entry. please enter a valid ETH amount for the initial reward.')
    return false
  }

  printLine(`initial reward of ${reward} eth selected.`)
  setReward(reward)
  return true
}

export const handleMinTimeInput = (
  minTime: string,
  setMinTime: (minTime: string) => void,
  printLine: PrintLine
) => {
  if (!Number.isFinite(Number(minTime))) {
    printLine(
      'invalid entry. minimum time must be a finite number.\nplease select a minimum time in days:'
    )
    return false
  }
  if (Number(minTime) < 2) {
    printLine(
      'invalid entry. minimum time must be at least 2 days.\nplease select a minimum time in days:'
    )
    return false
  }
  setMinTime(minTime)
  printLine(`selected minimum time: ${minTime} days`)
  return true
}

export const handleCreateCommission = async (
  command: string,
  reward: string,
  minTime: string,
  path: string,
  setPage: (page: string) => void,
  loading: SetLoading,
  factoryContract: Contract | null,
  printLine: PrintLine
) => {
  if (command.toLowerCase() !== 'yes') {
    setPage('home')
    printLine('okay. what do you want to do instead?')
    return false
  }

  if (!factoryContract) {
    printLine(
      'commission creation failed. no connection to factory contract, please your check metamask connection.'
    )
    return false
  }

  let options: { value: string }
  const numberDays = Number(minTime)
  if (!path || !Number.isFinite(numberDays) || numberDays < 2) {
    printLine('commission details are invalid. please restart commission creation.')
    return false
  }

  try {
    if (!reward || !Number.isFinite(Number(reward)) || Number(reward) <= 0) {
      printLine('commission reward must be a positive ETH amount.')
      return false
    }
    options = { value: parseEther(reward).toString() }
  } catch {
    printLine('commission reward is not a valid ETH amount.')
    return false
  }

  const minTimeSeconds = numberDays * 24 * 60 * 60
  if (!Number.isSafeInteger(minTimeSeconds)) {
    printLine('minimum time is outside the supported range.')
    return false
  }

  loading(true)
  try {
    printLine('approve in metamask')
    const tx = await factoryContract.createCommission(path, minTimeSeconds, options)
    printLine(`creating your commission... \ntransaction hash ${tx.hash}`)
    printLine('hang tight this will take a minute...')
    const receipt = await tx.wait()
    if (!receipt) {
      printLine('commission creation failed: no transaction receipt received.')
      return false
    }
    printLine('successfully uploaded')
    const comId = receipt.events?.[0]?.args?.commission
    if (!comId) {
      printLine('commission was created, but its address could not be read from the receipt.')
      return false
    }
    printLine(`commission address: ${comId}`)
    return comId
  } catch (err) {
    printLine(
      `${getTransactionErrorMessage(
        err,
        'commission creation failed',
        'user rejected transaction in metamask'
      )}. would you like to try again? (yes/no)`
    )
    return false
  } finally {
    loading(false)
  }
}
