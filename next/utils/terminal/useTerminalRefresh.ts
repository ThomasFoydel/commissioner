import { fetchEntry, handleDisplayEntryDetails } from './commands'
import { fetchCommission } from './data/commissions'

interface TerminalRefreshOptions {
  selectedCommission?: Commission
  selectedEntry?: Entry
  displayedEntries?: Entry[]
  setDisplayedEntries: (entries: Entry[] | ((previous: Entry[] | undefined) => Entry[])) => void
  setSelectedEntry: (entry: Entry) => void
  setSelectedCommission: (commission: Commission) => void
  setCommissionsDisplayed: (
    commissions: Commission[] | ((previous: Commission[] | undefined) => Commission[])
  ) => void
  clear: () => void
  printLine: (content: string) => void
  displayCommissionDetails: (commission: Commission) => void
}

export const useTerminalRefresh = ({
  selectedCommission,
  selectedEntry,
  displayedEntries,
  setDisplayedEntries,
  setSelectedEntry,
  setSelectedCommission,
  setCommissionsDisplayed,
  clear,
  printLine,
  displayCommissionDetails,
}: TerminalRefreshOptions) => {
  const refetchAndDisplayEntryDetails = async (pollForVoteChange = true) => {
    if (!selectedCommission) return printLine('error: no selected commission')
    if (!selectedEntry) return printLine('error: no selected entry')

    printLine('fetching updated entry data...')
    const updateAndDisplayState = (newEntry: Entry) => {
      const updatedEntries: Entry[] = (displayedEntries || []).map((entry) =>
        entry.id === newEntry.id ? newEntry : entry
      )
      setDisplayedEntries(updatedEntries)
      setSelectedEntry(newEntry)
      clear()
      handleDisplayEntryDetails(newEntry, setSelectedEntry, printLine)
    }

    let updatedEntry = await fetchEntry(selectedEntry.id)
    let attempts = 0
    const pollForIt = async () => {
      attempts++
      if (attempts > 100) return printLine('error fetching updated data')
      updatedEntry = await fetchEntry(selectedEntry.id)
      if (updatedEntry.voteAmount === selectedEntry.voteAmount) {
        setTimeout(pollForIt, 1000)
      } else {
        updateAndDisplayState(updatedEntry)
      }
    }

    if (pollForVoteChange) void pollForIt()
    else updateAndDisplayState(updatedEntry)
  }

  const refetchAndDisplayCommission = async () => {
    if (!selectedCommission) return printLine('error: no selected commission')
    const commission = await fetchCommission(selectedCommission.id)
    setSelectedCommission(commission)
    setCommissionsDisplayed((commissions = []) =>
      commissions.map((item) => (item.id === selectedCommission.id ? commission : item))
    )
    clear()
    displayCommissionDetails(commission)
  }

  return { refetchAndDisplayEntryDetails, refetchAndDisplayCommission }
}
