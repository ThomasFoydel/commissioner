import { JsonRpcSigner } from '@ethersproject/providers'
import { Contract } from 'ethers'
import { Interface } from 'ethers/lib/utils'
import { DocumentNode } from 'graphql'

import { client } from '../../../apollo/client'
import { entryDetails } from '../../../apollo/queries'
import commissionAbi from '../../ethers/ABIs/commissionABI.json'
import { getIpfsText, uploadTextToIpfs } from '../../ipfs/client'

const commissionInterface = new Interface(commissionAbi)

type PrintLine = (content: string) => void
type SetLoading = (value: boolean) => void

export const handleEntryIpfs = async (
  content: string,
  setEntryPath: (path: string) => void,
  loading: SetLoading,
  printLine: PrintLine
) => {
  loading(true)
  try {
    const path = await uploadTextToIpfs(content)
    setEntryPath(path)
    printLine(`ipfs upload successful. ipfs path: ${path}`)
    return true
  } catch {
    printLine('ipfs upload failed')
    return false
  } finally {
    loading(false)
  }
}

export const handleCreateEntry = async (
  command: string,
  commission: Commission,
  entryPath: string,
  signer: JsonRpcSigner,
  printLine: PrintLine,
  userId: string
) => {
  if (command.toLowerCase() === 'yes') {
    if (!commission || !entryPath) {
      printLine('entry content is missing. please submit it again.')
      return false
    }

    const userAlreadyEntered = commission?.submittedEntries
      ?.map((entry: Entry) => entry.author.id)
      .includes(userId)
    if (userAlreadyEntered) return printLine('you already entered this commission')

    try {
      const commissionContract = new Contract(commission.id, commissionInterface, signer)
      printLine('please approve transaction with metamask')
      const tx = await commissionContract.submitEntry(entryPath)
      printLine('creating entry...')
      printLine(`transaction hash: ${tx.hash}`)
      const receipt = await tx.wait()
      if (!receipt) {
        printLine('transaction failed: no receipt received.')
        return false
      }
      printLine('entry created')
      return true
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err)
      const code = (err as { code?: number | string })?.code
      printLine(
        code === 4001 || code === 'ACTION_REJECTED'
          ? 'user rejected transaction in metamask'
          : `transaction failed: ${message}`
      )
      printLine('would you like to try again? (yes/no)')
      return false
    }
  } else {
    printLine('okay. what would you like to do?')
    return false
  }
}

const processEntry = (entry: Entry, i: number | null) => {
  const { id, contributions, author, voteAmount, content, ipfsPath, timestamp } = entry
  const voters = contributions.map((v) => v?.vote?.voter?.id)
  const displayVoters =
    voters.length > 40
      ? voters.slice(0, 40).join(',\n            ') +
        `\n            and ${voters.length - 40} more...`
      : voters.length > 0
        ? voters.join(',\n            ')
        : 'no voters yet'
  const contentLimit = i === null ? 1000 : 120
  const displayContent =
    content.length > contentLimit ? `${content.slice(0, contentLimit)}...` : content
  const index = typeof i === 'number' ? `\nINDEX ${i + 1}` : ''
  return `${index}
    ID: ${id}
    TIMESTAMP: ${timestamp}
    AUTHOR: ${author?.id}
    VOTES: ${voteAmount}
    IPFS PATH: ${ipfsPath}
    VOTERS: ${displayVoters}
    CONTENT: ${displayContent}
    `
}

const getEntryContent = async (entry: Entry) => {
  const { ipfsPath } = entry
  const content = await getIpfsText(ipfsPath)
  return { ...entry, content }
}

export const handleDisplayEntries = async (
  printLine: PrintLine,
  setDisplayedEntries: (entries: Entry[]) => void,
  getEntriesQuery: DocumentNode,
  commission?: Commission,
  selectedUser?: User,
  isCurrent: () => boolean = () => true
) => {
  const variables: Record<string, string> = {}
  if (commission) variables.id = commission.id
  if (selectedUser) variables.userId = selectedUser.id
  const res = await client.query({
    query: getEntriesQuery,
    variables,
    fetchPolicy: 'no-cache',
  })
  if (!isCurrent()) return
  const entries = res?.data?.entries || []
  const entriesWithContent = await Promise.all(entries.map(getEntryContent))
  if (!isCurrent()) return
  setDisplayedEntries(entriesWithContent)
  if (selectedUser) printLine(`\nENTRIES BY USER ${selectedUser.id}`)
  else if (commission) printLine(`\nENTRIES FOR COMMISSION ${commission.id}`)
  else {
    printLine('no commission or user selected')
    return
  }
  const entryStrings = entriesWithContent.map(processEntry)
  entryStrings.forEach((entry) => printLine(entry))
  if (entryStrings.length === 0) printLine('empty page')
  printLine('commands: next, create entry, previous, entry details (index#), return')
}

export const fetchEntry = async (entryId: string) => {
  const variables = { entryId }
  const res = await client.query({
    query: entryDetails,
    variables,
    fetchPolicy: 'no-cache',
  })

  const entry = res?.data?.entry
  if (!entry) return null

  const entriesWithContent = await getEntryContent(entry)
  return entriesWithContent
}

export const handleDisplayEntryDetails = async (
  entry: Entry,
  setSelectedEntry: (entry: Entry) => void,
  printLine: PrintLine,
  isCurrent: () => boolean = () => true
) => {
  const entryWithContent = await getEntryContent(entry)
  if (!isCurrent()) return
  setSelectedEntry(entryWithContent)
  const entryText = processEntry(entryWithContent, null)
  printLine(`\nDETAILS FOR ENTRY ${entryWithContent.id}`)
  printLine(entryText)
  printLine('commands: vote, view author, ipfs, return')
  return true
}
