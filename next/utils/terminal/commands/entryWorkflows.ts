import { JsonRpcSigner } from '@ethersproject/providers'

import { handleCreateEntry } from './entries'

type PrintLine = (content: string) => void
type SetLoading = (value: boolean) => void
type Clear = () => void
type RefetchCommission = () => Promise<void>

export const handleCreateEntryPage = (
  account: string,
  printLine: PrintLine,
  selectedCommission: Commission,
  navigate: () => void
) => {
  if (!account) return printLine('error: metamask not connected')
  if (selectedCommission) {
    if (
      selectedCommission.submittedEntries
        .map((e: Entry) => e.author.id)
        .includes(account.toLowerCase())
    ) {
      return printLine('error: you have already entered this commission')
    }
    if (selectedCommission?.commissioner?.id === account.toLowerCase()) {
      return printLine('error: you cannot enter your own commission')
    }
    navigate()
  }
}

export const handleConfirmEntry = async (
  command: string,
  selectedCommission: Commission,
  signer: JsonRpcSigner,
  account: string,
  entryPath: string,
  printLine: PrintLine,
  loading: SetLoading,
  refetchAndDisplayCommission: RefetchCommission
) => {
  if (!selectedCommission || !signer || !account) {
    printLine(!selectedCommission ? 'no selected commission' : 'metamask not connected')
    return
  }

  loading(true)
  try {
    const succeeded = await handleCreateEntry(
      command,
      selectedCommission,
      entryPath,
      signer,
      printLine,
      account
    )

    if (succeeded) await refetchAndDisplayCommission()
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    printLine(`entry confirmation failed: ${message}`)
  } finally {
    loading(false)
  }
}

export const handleViewEntries = (
  selectedCommission: Commission | undefined,
  printLine: PrintLine,
  clear: Clear,
  navigateToEntries: (commission?: Commission, user?: User) => void,
  selectedUser?: User
) => {
  if (!selectedCommission && !selectedUser) return printLine('no commission or user selected')
  if (selectedCommission && Number(selectedCommission.entryCount) === 0)
    return printLine('no entries yet. be the first...')
  clear()
  navigateToEntries(selectedCommission, selectedUser)
}

export const handleEntryDetails = async (
  loading: SetLoading,
  clear: Clear,
  displayedEntries: Entry[] | undefined,
  printLine: PrintLine,
  command: string,
  navigateToEntry: (entry: Entry) => void,
  displayEntryDetails: (entry: Entry) => Promise<unknown> | unknown
) => {
  clear()
  if (!displayedEntries) {
    printLine('error: no entries selected')
    return
  }
  const index = Number(command.split('entry details')[1])
  if (!Number.isInteger(index) || index < 1 || index > displayedEntries.length) {
    printLine('invalid entry index')
    return
  }

  const entry = displayedEntries[index - 1]
  navigateToEntry(entry)
  loading(true)
  try {
    await displayEntryDetails(entry)
  } finally {
    loading(false)
  }
}
