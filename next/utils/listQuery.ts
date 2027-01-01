import { NextRouter } from 'next/router'

export const getListQuery = (router: NextRouter, defaultSort: string, allowedSorts: string[]) => {
  const value = (key: string, fallback: string) => {
    const queryValue = router.query[key]
    return typeof queryValue === 'string' ? queryValue : fallback
  }
  const pageValue = Number(value('page', '1'))
  const perPageValue = Number(value('perPage', '5'))
  const requestedSort = value('sort', defaultSort)
  const requestedDirection = value('direction', 'asc')
  return {
    order: allowedSorts.includes(requestedSort) ? requestedSort : defaultSort,
    direction: ['asc', 'desc'].includes(requestedDirection) ? requestedDirection : 'asc',
    page: Number.isSafeInteger(pageValue) && pageValue > 0 ? pageValue - 1 : 0,
    perPage: [5, 10, 20].includes(perPageValue) ? perPageValue : 5,
  }
}

export const updateListQuery = (router: NextRouter, updates: Record<string, string | number>) => {
  const query = { ...router.query, ...updates }
  Object.keys(query).forEach((key) => {
    if (query[key] === undefined || query[key] === '') delete query[key]
  })
  return router.push({ pathname: router.pathname, query }, undefined, {
    shallow: true,
    scroll: false,
  })
}
