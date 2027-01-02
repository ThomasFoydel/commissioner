import { BigNumber } from 'ethers'
import { DocumentNode } from 'graphql'

import { fetchCommission, fetchCommissions, searchCommissions } from '../data/commissions'
import { getUser } from '../data/users'
import { makeCommissionString } from '../formatting'

type PrintLine = (content: string) => void
type SetLoading = (value: boolean) => void

export const handleDisplayCommissions = async (
  printLine: PrintLine,
  loading: SetLoading,
  setCommissionsDisplayed: (commissions: Commission[]) => void,
  getCommissionsQuery: DocumentNode,
  page: number,
  user?: User,
  isCurrent: () => boolean = () => true
) => {
  loading(true)
  try {
    const coms = await fetchCommissions(getCommissionsQuery, user)
    if (!isCurrent()) return
    const comStrings = await Promise.all(
      coms.map((com, i) => makeCommissionString(com, i + 1, false))
    )
    if (!isCurrent()) return
    printLine(`\nCOMMISSIONS${user ? ` BY USER ${user.id}` : ''}`)
    printLine(`page ${page + 1}`)
    setCommissionsDisplayed(coms)
    comStrings.forEach((com) => printLine(com))
    printLine('\n\n')
    printLine(
      'commands: next, back, sort (field), direction (asc/desc), details (index#), page (page#), return'
    )
  } finally {
    if (isCurrent()) loading(false)
  }
}

export const handleDisplaySearchedCommissions = async (
  printLine: PrintLine,
  loading: SetLoading,
  setCommissionsDisplayed: (commissions: Commission[]) => void,
  search: string,
  page: number,
  perPage: number,
  sort: string,
  direction: string,
  user?: User,
  isCurrent: () => boolean = () => true,
  field?: 'prompt' | 'id' | 'address'
) => {
  loading(true)
  try {
    const results = await searchCommissions(search, user, field)
    if (!isCurrent()) return
    if (sort !== 'none') {
      results.sort((a, b) => {
        let comparison = 0
        if (sort === 'reward') {
          const left = BigNumber.from(a.reward)
          const right = BigNumber.from(b.reward)
          comparison = left.lt(right) ? -1 : left.gt(right) ? 1 : 0
        } else {
          const field = sort === 'created' ? 'timestamp' : sort
          const left = Number(a[field])
          const right = Number(b[field])
          comparison = left < right ? -1 : left > right ? 1 : 0
        }
        return direction === 'desc' ? -comparison : comparison
      })
    }
    const start = page * perPage
    const commissions = results.slice(start, start + perPage)
    const comStrings = await Promise.all(
      commissions.map((commission, index) => makeCommissionString(commission, index + 1, false))
    )
    if (!isCurrent()) return
    printLine(`\nCOMMISSION SEARCH: ${search}${user ? ` BY USER ${user.id}` : ''}`)
    printLine(`page ${page + 1} (${results.length} results)`)
    setCommissionsDisplayed(commissions)
    if (!commissions.length) printLine('no matching commissions')
    comStrings.forEach((commission) => printLine(commission))
    printLine('\n\n')
    printLine(
      'commands: search (query), next, back, sort (field), direction (asc/desc), details (index#), page (page#), return'
    )
  } finally {
    if (isCurrent()) loading(false)
  }
}

export const handleDisplayCommissionDetails = async (
  printLine: PrintLine,
  loading: SetLoading,
  commission: Commission,
  account: string,
  isCurrent: () => boolean = () => true
) => {
  loading(true)
  try {
    const characters = await makeCommissionString(commission, null, true)
    if (!isCurrent()) return

    printLine('\nCOMMISSION DETAILS')
    printLine('')
    printLine(characters)
    printLine('')

    const { commissioner, timestamp, minTime, canBeCancelled, winningAuthor, active, forerunner } =
      commission
    const now = Date.now() / 1000
    const secondsPassed = now - Number(timestamp)
    const userIsCommissioner = Boolean(account) && commissioner.id === account.toLowerCase()
    const comTriggerOpen = secondsPassed > Number(minTime)
    const cancelOption = canBeCancelled && userIsCommissioner ? 'cancel, ' : ''
    const minTimePlusTwoDays = Number(minTime) + 172_800
    const publicTriggerOpen = secondsPassed > minTimePlusTwoDays
    const addRewardOption = active ? 'add reward, ' : ''
    const tipWinnerOption = winningAuthor ? 'tip winner, ' : ''
    const tipCommissionerOption = winningAuthor && !userIsCommissioner ? 'tip commissioner, ' : ''
    const triggerOption =
      active && forerunner && ((comTriggerOpen && userIsCommissioner) || publicTriggerOpen)
        ? 'select winner, '
        : ''

    const tipOptions = `${tipWinnerOption}${tipCommissionerOption}`
    const options = `${tipOptions}${triggerOption}${addRewardOption}${cancelOption}`

    const createEntryOption = userIsCommissioner ? '' : 'create entry, '
    printLine(
      `commands: view entries, ${createEntryOption}${options}view commissioner, ipfs, return`
    )
  } finally {
    loading(false)
  }
}

export const handleDisplayUser = async (
  account: string,
  printLine: PrintLine,
  setSelectedUser: (user: User | null) => void,
  navigateToProfile: ((user: User) => void) | null,
  isCurrent: () => boolean = () => true
) => {
  try {
    const user: User = await getUser(account)
    if (!isCurrent()) return
    if (!user) return printLine(`user ${account} not found`)
    setSelectedUser(user)
    navigateToProfile?.(user)
    printLine('')
    printLine('USER PROFILE')
    printLine(`user id ${account}`)
    printLine(`commissions created: ${user.commissionsCreated}`)
    printLine(`commissions cancelled: ${user.commissionsCancelled}`)
    printLine(`commissions won: ${user.commissionsWon}`)
    printLine(`entries made: ${user.entriesMade}`)
    printLine(`tips earned: ${user.tipsEarned}`)
    printLine(`value earned: ${user.votesEarned}`)
    printLine(`value contributed: ${user.valueContributed}`)
    printLine(`votes cast: ${user.votesCast}`)
    printLine('commands: user commissions, user entries, return')
  } catch (err) {
    printLine(err instanceof Error ? err.message : String(err))
  }
}

export const handleCommissionDetails = (
  index: number,
  commissionsDisplayed: Commission[] | undefined,
  printLine: PrintLine,
  clear: () => void,
  navigateToCommission: (commission: Commission) => void,
  setSelectedCommission: (commission: Commission) => void
) => {
  if (!commissionsDisplayed) return printLine('no commissions selected')
  if (!Number.isInteger(index) || index < 1 || index > commissionsDisplayed.length) {
    return printLine('invalid index')
  }
  clear()
  navigateToCommission(commissionsDisplayed[Number(index) - 1])
  setSelectedCommission(commissionsDisplayed[Number(index) - 1])
}

export const handleDisplayCommissionDetailsById = async (
  printLine: PrintLine,
  id: string,
  setSelectedCommission: (commission: Commission) => void,
  navigateToCommission: (commission: Commission) => void,
  isCurrent: () => boolean = () => true
) => {
  for (let attempt = 0; attempt < 100; attempt++) {
    if (!isCurrent()) return

    try {
      const commission = await fetchCommission(id)
      if (!isCurrent()) return

      if (commission) {
        setSelectedCommission(commission)
        navigateToCommission(commission)
        return
      }
    } catch {
      if (isCurrent()) printLine('error displaying commission details')
      return
    }

    if (attempt < 99) {
      await new Promise<void>((resolve) => setTimeout(resolve, 1000))
    }
  }

  if (isCurrent()) printLine('error fetching commission data')
}
