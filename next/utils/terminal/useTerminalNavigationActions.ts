import { useRef } from 'react'

import {
  handleCommissionDetails,
  handleDisplayCommissionDetailsById,
  handleDisplayEntryDetails,
  handleEntryDetails,
  handleViewEntries,
} from './commands'
import { TerminalRoute } from './router/types'

interface TerminalNavigationActionsOptions {
  route: TerminalRoute
  account?: string
  selectedCommission?: Commission
  selectedEntry?: Entry
  selectedUser?: User | null
  commissionsDisplayed?: Commission[]
  displayedEntries?: Entry[]
  printLine: (content: string) => void
  loading: (value: boolean) => void
  clear: () => void
  setSelectedCommission: (commission: Commission) => void
  setSelectedEntry: (entry: Entry) => void
  setSelectedUser: (user: User | null) => void
  navigate: (route: TerminalRoute) => void
  displayCommissionDetails: (commission: Commission) => void
}

export const useTerminalNavigationActions = ({
  route,
  account,
  selectedCommission,
  selectedEntry,
  selectedUser,
  commissionsDisplayed,
  displayedEntries,
  printLine,
  loading,
  clear,
  setSelectedCommission,
  setSelectedEntry,
  navigate,
  displayCommissionDetails,
}: TerminalNavigationActionsOptions) => {
  const currentRouteRef = useRef(route)
  currentRouteRef.current = route
  const isCurrentRoute = () => JSON.stringify(currentRouteRef.current) === JSON.stringify(route)
  const displayEntryDetails = (entry: Entry) =>
    handleDisplayEntryDetails(entry, setSelectedEntry, printLine)

  const displayCommissionDetailsById = (id: string) =>
    handleDisplayCommissionDetailsById(
      printLine,
      id,
      setSelectedCommission,
      (commission) => navigate({ name: 'commission', commissionId: commission.id }),
      isCurrentRoute
    )

  const viewEntries = () => {
    const commission =
      route.name === 'commission' || route.name === 'entries' ? selectedCommission : undefined
    const user =
      route.name === 'profile' ||
      route.name === 'user-entries' ||
      (route.name === 'commissions' && route.userId)
        ? selectedUser
        : undefined

    return handleViewEntries(
      commission,
      printLine,
      clear,
      (selected, selectedUser) =>
        navigate(
          selectedUser
            ? { name: 'user-entries', userId: selectedUser.id }
            : { name: 'entries', commissionId: selected?.id || '' }
        ),
      user
    )
  }

  const entryDetails = (command: string) =>
    handleEntryDetails(
      loading,
      clear,
      displayedEntries,
      printLine,
      command,
      (entry) => navigate({ name: 'entry', entryId: entry.id }),
      displayEntryDetails
    )

  const commissionDetails = (index: number) =>
    handleCommissionDetails(
      index,
      commissionsDisplayed,
      printLine,
      clear,
      (commission) => navigate({ name: 'commission', commissionId: commission.id }),
      setSelectedCommission,
      displayCommissionDetails
    )

  const displayUserProfile = (user?: string) => {
    const userId = user || account
    if (!userId) return printLine('metamask not connected')
    navigate({ name: 'profile', userId })
  }

  const viewEntryAuthor = () => {
    const userId = selectedEntry?.author.id
    if (!userId) return printLine('error: no selected entry')
    navigate({ name: 'profile', userId })
  }

  const displayUserCommissions = (user: User) => navigate({ name: 'commissions', userId: user.id })

  return {
    displayCommissionDetailsById,
    viewEntries,
    entryDetails,
    commissionDetails,
    displayUserProfile,
    viewEntryAuthor,
    displayUserCommissions,
  }
}
