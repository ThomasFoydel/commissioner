import { useQuery } from '@apollo/client'
import { BigNumber } from 'ethers'
import { NextPage } from 'next'
import Link from 'next/link'
import { useRouter } from 'next/router'
import React, { FormEvent, useEffect, useMemo, useState } from 'react'
import { H, Level } from 'react-accessible-headings'

import CommissionSorter from '../../components/CommissionSorter'
import CommissionSummary from '../../components/CommissionSummary'
import PageSelector from '../../components/PageSelector'
import TypeOut from '../../components/TypeOut'
import { getListQuery, updateListQuery } from '../../utils/listQuery'
import { makeCommissionQuery, searchCommissions } from '../../utils/terminal/data/commissions'
import Layout from '../layouts/CRT'

const Commissions = () => {
  const router = useRouter()
  const { order, direction, page, perPage } = getListQuery(router, 'created', [
    'reward',
    'entryCount',
    'created',
    'minTime',
    'none',
  ])
  const search = typeof router.query.search === 'string' ? router.query.search : ''
  const [searchInput, setSearchInput] = useState(search)
  const [searchResults, setSearchResults] = useState<Commission[]>([])
  const [searchLoading, setSearchLoading] = useState(false)
  const [searchError, setSearchError] = useState('')

  useEffect(() => setSearchInput(search), [search])

  useEffect(() => {
    let cancelled = false

    if (!router.isReady || !search) {
      setSearchResults([])
      setSearchError('')
      setSearchLoading(false)
      return
    }

    setSearchLoading(true)
    setSearchError('')
    searchCommissions(search)
      .then((results) => {
        if (!cancelled) setSearchResults(results)
      })
      .catch(() => {
        if (!cancelled) setSearchError('Unable to search commissions. Please try again.')
      })
      .finally(() => {
        if (!cancelled) setSearchLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [router.isReady, search])

  const setPage = (update: (page: number) => number) =>
    void updateListQuery(router, { page: String(update(page) + 1) })
  const setOrder = (sort: string) => void updateListQuery(router, { sort, page: '1' })
  const setDirection = (value: string) =>
    void updateListQuery(router, { direction: value, page: '1' })
  const setPerPage = (value: number) => void updateListQuery(router, { perPage: value, page: '1' })

  const { data, loading: queryLoading } = useQuery(
    makeCommissionQuery(order, direction, page, perPage),
    { skip: Boolean(search) }
  )

  const sortedSearchResults = useMemo(() => {
    const results = [...searchResults]
    if (order === 'none') return results

    results.sort((a, b) => {
      let comparison = 0
      if (order === 'reward') {
        const left = BigNumber.from(a.reward)
        const right = BigNumber.from(b.reward)
        comparison = left.lt(right) ? -1 : left.gt(right) ? 1 : 0
      } else {
        const field = order === 'created' ? 'timestamp' : order
        const left = Number(a[field])
        const right = Number(b[field])
        comparison = left < right ? -1 : left > right ? 1 : 0
      }
      return direction === 'desc' ? -comparison : comparison
    })

    return results
  }, [searchResults, order, direction])

  const commissions = search
    ? sortedSearchResults.slice(page * perPage, (page + 1) * perPage)
    : data?.commissions
  const loading = search ? searchLoading : queryLoading

  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    void updateListQuery(router, { search: searchInput.trim(), page: '1' })
  }

  const clearSearch = () => {
    setSearchInput('')
    void updateListQuery(router, { search: '', page: '1' })
  }

  return (
    <div>
      <H>
        <TypeOut>COMMISSIONS</TypeOut>
      </H>
      <Level>
        <form onSubmit={submitSearch} className="my-3 flex flex-wrap items-center gap-2">
          <input
            className="input w-full sm:w-auto"
            aria-label="Search commissions"
            placeholder="Search prompts, IDs, or addresses"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
          />
          <button className="button" type="submit">
            SEARCH
          </button>
          {search && (
            <button className="button" type="button" onClick={clearSearch}>
              CLEAR
            </button>
          )}
        </form>
        <CommissionSorter
          onDirectionChange={setDirection}
          onOrderChange={setOrder}
          onPerPageChange={setPerPage}
          order={order}
          direction={direction}
          perPage={perPage}
        />
        {searchError && <p role="alert">{searchError}</p>}
        {loading && <p>Loading commissions...</p>}
        <div>
          {commissions &&
            !loading &&
            commissions.map((commission: Commission) => (
              <CommissionSummary key={commission.id} commission={commission} />
            ))}
          {search && !loading && !searchError && (
            <p className="my-2"> {sortedSearchResults.length} matching commissions</p>
          )}
          {search && !loading && !searchError && !sortedSearchResults.length && (
            <p>No matching commissions.</p>
          )}
        </div>
        {(!search || sortedSearchResults.length > perPage) && (
          <PageSelector
            onChange={setPage}
            page={page}
            maxPage={
              search ? Math.max(0, Math.ceil(sortedSearchResults.length / perPage) - 1) : undefined
            }
          />
        )}

        <Link style={{ textShadow: 'none' }} href="/create">
          <div className="button mt-4 w-[256px] center text-center">
            <TypeOut>CREATE COMMISSION</TypeOut>
          </div>
        </Link>
      </Level>
    </div>
  )
}

Commissions.getLayout = function getLayout(page: NextPage) {
  return <Layout>{page}</Layout>
}

export default Commissions
