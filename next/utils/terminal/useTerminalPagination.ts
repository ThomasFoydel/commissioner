import { commissionOrderFields, directions, entrySortFields } from '../constants'
import { TerminalRoute } from './router/types'

interface TerminalPaginationOptions {
  route: TerminalRoute
  selectedCommissionId?: string
  navigate: (route: TerminalRoute) => void
  printLine: (content: string) => void
}

export const useTerminalPagination = ({
  route,
  selectedCommissionId,
  navigate,
  printLine,
}: TerminalPaginationOptions) => {
  const currentPage = () =>
    route.name === 'commissions' || route.name === 'entries' || route.name === 'user-entries'
      ? (route.page || 1) - 1
      : 0

  const commissionRoute = (page: number, sort?: string, direction?: string) => ({
    name: 'commissions' as const,
    userId:
      route.name === 'commissions'
        ? route.userId
        : route.name === 'workflow' && 'userId' in route
          ? route.userId
          : undefined,
    page: page + 1,
    sort: sort || (route.name === 'commissions' ? route.sort : undefined) || 'created',
    direction: direction || (route.name === 'commissions' ? route.direction : undefined) || 'asc',
    perPage: route.name === 'commissions' ? route.perPage : undefined,
    search: route.name === 'commissions' ? route.search : undefined,
    searchField: route.name === 'commissions' ? route.searchField : undefined,
  })

  const entriesRoute = (page: number, sort?: string, direction?: string) => {
    const userId = route.name === 'user-entries' ? route.userId : undefined
    const commissionId = route.name === 'entries' ? route.commissionId : selectedCommissionId
    const currentSort =
      route.name === 'entries' || route.name === 'user-entries' ? route.sort : undefined
    const currentDirection =
      route.name === 'entries' || route.name === 'user-entries' ? route.direction : undefined

    return userId
      ? {
          name: 'user-entries' as const,
          userId,
          page: page + 1,
          sort: sort || currentSort || 'created',
          direction: direction || currentDirection || 'asc',
          perPage: route.name === 'user-entries' ? route.perPage : undefined,
        }
      : {
          name: 'entries' as const,
          commissionId: commissionId || '',
          page: page + 1,
          sort: sort || currentSort || 'created',
          direction: direction || currentDirection || 'asc',
          perPage: route.name === 'entries' ? route.perPage : undefined,
        }
  }

  const searchCommissions = (search: string, field?: 'prompt' | 'id' | 'address') => {
    navigate({
      ...commissionRoute(0),
      search: search.trim() || undefined,
      searchField: field,
    })
  }

  const sortCommissions = (field: string) => {
    const normalized = field
      .replace(/^sort\s+/i, '')
      .trim()
      .toLowerCase()
    if (!commissionOrderFields.includes(normalized))
      return printLine(`invalid sort field. choose: ${commissionOrderFields.join(', ')}`)
    navigate(commissionRoute(0, normalized, route.name === 'commissions' ? route.direction : 'asc'))
  }

  const commissionsDirection = (direction: string) => {
    const normalized = direction.trim().toLowerCase()
    if (!directions.includes(normalized))
      return printLine(`invalid direction. choose: ${directions.join(', ')}`)
    navigate(commissionRoute(0, route.name === 'commissions' ? route.sort : 'created', normalized))
  }

  const commissionsNext = () => navigate(commissionRoute(currentPage() + 1))
  const commissionsBack = () => navigate(commissionRoute(Math.max(0, currentPage() - 1)))
  const commissionsPageSelect = (page: number) => {
    if (Number.isInteger(page) && page >= 0) navigate(commissionRoute(page))
  }

  const entriesSort = (field: string) => {
    const normalized = field.trim().toLowerCase()
    if (!entrySortFields.includes(normalized))
      return printLine(`invalid sort field. choose: ${entrySortFields.join(', ')}`)
    navigate(
      entriesRoute(
        0,
        normalized,
        route.name === 'entries' || route.name === 'user-entries' ? route.direction : 'asc'
      )
    )
  }

  const entriesDirection = (direction: string) => {
    const normalized = direction.trim().toLowerCase()
    if (!directions.includes(normalized))
      return printLine(`invalid direction. choose: ${directions.join(', ')}`)
    navigate(
      entriesRoute(
        0,
        route.name === 'entries' || route.name === 'user-entries' ? route.sort : 'created',
        normalized
      )
    )
  }

  const entriesNextPage = () => navigate(entriesRoute(currentPage() + 1))
  const entriesBackPage = () => navigate(entriesRoute(Math.max(0, currentPage() - 1)))
  const entriesPageSelect = (page: number) => {
    if (Number.isInteger(page) && page >= 0) navigate(entriesRoute(page))
  }

  return {
    sortCommissions,
    searchCommissions,
    commissionsDirection,
    commissionsNext,
    commissionsBack,
    commissionsPageSelect,
    entriesSort,
    entriesDirection,
    entriesNextPage,
    entriesBackPage,
    entriesPageSelect,
  }
}
