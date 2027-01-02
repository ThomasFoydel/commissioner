import { useEffect, useRef } from 'react'

import { commissionsPerPage, entriesPerPage } from '../constants'
import {
  fetchEntry,
  handleDisplayCommissions,
  handleDisplayEntries,
  handleDisplayEntryDetails,
  handleDisplaySearchedCommissions,
  handleDisplayUser,
} from './commands'
import { fetchCommission, makeCommissionQuery } from './data/commissions'
import { makeEntriesQuery } from './data/entries'
import { getUser } from './data/users'
import { TerminalRoute } from './router/types'

interface RouteRendererOptions {
  route: TerminalRoute
  ready: boolean
  account?: string | null
  printLine: (content: string) => void
  clear: () => void
  loading: (value: boolean) => void
  setCommissionsDisplayed: (commissions: Commission[]) => void
  setDisplayedEntries: (entries: Entry[]) => void
  setSelectedCommission: (commission: Commission) => void
  setSelectedEntry: (entry: Entry) => void
  setSelectedUser: (user: User | null) => void
  displayCommissionDetails: (commission: Commission, isCurrent: () => boolean) => void
}

const bannerText = `\nCOMMISSIONER\ncommands: commissions, create, user (address), entry (id), about, profile`

const workflowPrompts = {
  'commission-search': '\nenter a search query (or prompt, id, or address followed by a query):',
  'commission-prompt': 'to create a new commission, enter content:',
  'commission-reward': 'enter the commission reward (in ETH):',
  'commission-min-time': 'enter the minimum time (in days):',
  'commission-confirm': 'create commission? enter yes to confirm:',
  'entry-content': 'enter your entry content:',
  'entry-confirm': 'submit entry? enter yes to confirm:',
  'vote-amount': 'enter vote amount (in ETH):',
  'vote-confirm': 'confirm vote? enter yes to proceed:',
  'add-reward': 'enter amount (in ETH)',
  'tip-winner': 'enter amount (in ETH)',
  'tip-commissioner': 'enter amount (in ETH)',
} as const

export const useTerminalRouteRenderer = ({
  route,
  ready,
  account,
  printLine,
  clear,
  loading,
  setCommissionsDisplayed,
  setDisplayedEntries,
  setSelectedCommission,
  setSelectedEntry,
  setSelectedUser,
  displayCommissionDetails,
}: RouteRendererOptions) => {
  const renderSequence = useRef(0)
  const currentRouteRef = useRef(route)
  currentRouteRef.current = route
  const routeKey = JSON.stringify(route)
  const renderRoute = useRef<(nextRoute: TerminalRoute) => Promise<void>>(async () => {})
  const lastRenderedRoute = useRef<TerminalRoute | null>(null)

  renderRoute.current = async (nextRoute) => {
    const sequence = ++renderSequence.current
    const isCurrentRender = () => sequence === renderSequence.current
    const previousRoute = lastRenderedRoute.current
    const previousCommissionId =
      previousRoute?.name === 'workflow' && 'commissionId' in previousRoute
        ? previousRoute.commissionId
        : undefined
    const nextCommissionId =
      nextRoute.name === 'workflow' && 'commissionId' in nextRoute
        ? nextRoute.commissionId
        : undefined
    const previousEntryId =
      previousRoute?.name === 'workflow' && 'entryId' in previousRoute
        ? previousRoute.entryId
        : undefined
    const nextEntryId =
      nextRoute.name === 'workflow' && 'entryId' in nextRoute ? nextRoute.entryId : undefined
    const isWorkflowTransition =
      previousRoute?.name === 'workflow' &&
      nextRoute.name === 'workflow' &&
      previousCommissionId === nextCommissionId &&
      previousEntryId === nextEntryId

    if (!isWorkflowTransition) clear()
    lastRenderedRoute.current = nextRoute

    switch (nextRoute.name) {
      case 'home':
        printLine(bannerText)
        return
      case 'commissions': {
        const user = nextRoute.userId ? await getUser(nextRoute.userId) : undefined
        if (!isCurrentRender()) return
        if (nextRoute.userId && !user) return printLine(`user ${nextRoute.userId} not found`)
        setSelectedUser(user || null)
        const page = Math.max(0, (nextRoute.page || 1) - 1)
        if (nextRoute.search) {
          return handleDisplaySearchedCommissions(
            printLine,
            loading,
            setCommissionsDisplayed,
            nextRoute.search,
            page,
            nextRoute.perPage || commissionsPerPage,
            nextRoute.sort || 'created',
            nextRoute.direction || 'asc',
            user,
            isCurrentRender,
            nextRoute.searchField
          )
        }
        const query = makeCommissionQuery(
          nextRoute.sort || 'created',
          nextRoute.direction || 'asc',
          page,
          nextRoute.perPage || commissionsPerPage,
          user
        )
        return handleDisplayCommissions(
          printLine,
          loading,
          setCommissionsDisplayed,
          query,
          page,
          user,
          isCurrentRender
        )
      }
      case 'commission': {
        const commission = await fetchCommission(nextRoute.commissionId)
        if (!isCurrentRender()) return
        if (!commission) return printLine(`commission ${nextRoute.commissionId} not found`)
        setSelectedCommission(commission)
        return displayCommissionDetails(commission, isCurrentRender)
      }
      case 'entries': {
        const commission = await fetchCommission(nextRoute.commissionId)
        if (!isCurrentRender()) return
        if (!commission) return printLine(`commission ${nextRoute.commissionId} not found`)
        setSelectedCommission(commission)
        setSelectedUser(null)
        const page = Math.max(0, (nextRoute.page || 1) - 1)
        const query = makeEntriesQuery(
          nextRoute.sort || 'created',
          nextRoute.direction || 'asc',
          page,
          nextRoute.perPage || entriesPerPage,
          null
        )
        return handleDisplayEntries(
          printLine,
          setDisplayedEntries,
          query,
          commission,
          null,
          isCurrentRender
        )
      }
      case 'entry': {
        const entry = await fetchEntry(nextRoute.entryId)
        if (!isCurrentRender()) return
        if (!entry) return printLine(`entry ${nextRoute.entryId} not found`)
        setSelectedEntry(entry)
        await handleDisplayEntryDetails(entry, setSelectedEntry, printLine, isCurrentRender)
        return
      }
      case 'profile':
        return handleDisplayUser(
          nextRoute.userId || account,
          printLine,
          setSelectedUser,
          null,
          isCurrentRender
        )
      case 'workflow': {
        if ('commissionId' in nextRoute) {
          const commission = await fetchCommission(nextRoute.commissionId)
          if (!isCurrentRender()) return
          if (!commission) return printLine(`commission ${nextRoute.commissionId} not found`)
          setSelectedCommission(commission)
        }

        if ('entryId' in nextRoute) {
          const entry = await fetchEntry(nextRoute.entryId)
          if (!isCurrentRender()) return
          if (!entry) return printLine(`entry ${nextRoute.entryId} not found`)
          setSelectedEntry(entry)
          const commission = await fetchCommission(entry.commission.id)
          if (!isCurrentRender()) return
          if (!commission) return printLine(`commission ${entry.commission.id} not found`)
          setSelectedCommission(commission)
        }

        return printLine(workflowPrompts[nextRoute.workflow])
      }
      case 'user-entries': {
        const user = await getUser(nextRoute.userId)
        if (!isCurrentRender()) return
        if (!user) return printLine(`user ${nextRoute.userId} not found`)
        setSelectedUser(user)
        const page = Math.max(0, (nextRoute.page || 1) - 1)
        const query = makeEntriesQuery(
          nextRoute.sort || 'created',
          nextRoute.direction || 'asc',
          page,
          nextRoute.perPage || entriesPerPage,
          user
        )
        return handleDisplayEntries(
          printLine,
          setDisplayedEntries,
          query,
          undefined,
          user,
          isCurrentRender
        )
      }
    }
  }

  useEffect(() => {
    if (!ready) return
    void renderRoute.current(currentRouteRef.current)
  }, [ready, routeKey])
}
