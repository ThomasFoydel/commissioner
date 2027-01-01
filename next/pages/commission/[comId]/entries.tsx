import { useQuery } from '@apollo/client'
import { useEthers } from '@usedapp/core'
import { NextPage } from 'next'
import Link from 'next/link'
import { useRouter } from 'next/router'
import React, { useState } from 'react'
import { H, Level } from 'react-accessible-headings'

import { commmissionWithoutEntries, makeCommissionEntriesQuery } from '../../../apollo/queries'
import EntryForm from '../../../components/EntryForm'
import EntrySorter from '../../../components/EntrySorter'
import EntrySummary from '../../../components/EntrySummary'
import InterplanetaryContent from '../../../components/InterplanetaryContent'
import LoadingDots from '../../../components/LoadingDots'
import PageSelector from '../../../components/PageSelector'
import TypeOut from '../../../components/TypeOut'
import { getListQuery, updateListQuery } from '../../../utils/listQuery'
import Layout from '../../layouts/CRT'

const Entries = () => {
  const router = useRouter()
  const { comId } = router.query
  const { account } = useEthers()
  const { order, direction, page, perPage } = getListQuery(router, 'created', [
    'vote',
    'created',
    'none',
  ])
  const setPage = (update: (page: number) => number) =>
    void updateListQuery(router, { page: String(update(page) + 1) })
  const setOrder = (sort: string) => void updateListQuery(router, { sort, page: '1' })
  const setDirection = (value: string) =>
    void updateListQuery(router, { direction: value, page: '1' })
  const setPerPage = (value: number) => void updateListQuery(router, { perPage: value, page: '1' })

  const { data: comData, loading: comLoading } = useQuery(commmissionWithoutEntries, {
    variables: { comId },
  })
  const { data: entriesData, loading } = useQuery(
    makeCommissionEntriesQuery(order, direction, page, perPage),
    {
      variables: { comId },
      pollInterval: 4000,
    }
  )
  const entries = entriesData?.entries
  const commission = comData?.commission
  const [enterFormOpen, setEnterFormOpen] = useState(false)

  if (!loading && !comLoading && commission === undefined && entries === undefined) {
    return <TypeOut>ENTRY DATA FOR COMMISSION {comId} NOT FOUND</TypeOut>
  }
  if (commission === undefined || entries === undefined) return <LoadingDots />

  const { active, commissioner } = commission

  const userHasAlreadyEntered =
    account &&
    entries &&
    entries.some((entry: Entry) => entry?.author?.id === account.toLowerCase())

  const userCanEnter =
    !loading &&
    account &&
    active &&
    commissioner.id !== account.toLowerCase() &&
    !userHasAlreadyEntered

  const entrySuccess = () => {
    setEnterFormOpen(false)
  }

  return (
    <div>
      <Link href={`/commission/${commission.id}`}>
        <H>
          <TypeOut>ENTRIES FOR COMMISSION {commission.id}</TypeOut>
        </H>
      </Link>
      <Level>
        <div>
          <TypeOut>PROMPT</TypeOut>
          <InterplanetaryContent path={commission.prompt} maxChars={100} />
        </div>

        {userCanEnter && (
          <div>
            <button className="button" onClick={() => setEnterFormOpen((o) => !o)}>
              <TypeOut>ENTER COMMISSION</TypeOut>
            </button>
            {enterFormOpen && <EntryForm id={String(comId)} onComplete={entrySuccess} />}
          </div>
        )}
        <EntrySorter
          onDirectionChange={setDirection}
          onOrderChange={setOrder}
          onPerPageChange={setPerPage}
          order={order}
          direction={direction}
          perPage={perPage}
        />
        {entries && !loading && (
          <>
            {entries.length === 0 ? (
              <p>NO ENTRIES MADE FOR THIS COMMISSION</p>
            ) : (
              entries.map((entry: Entry) => <EntrySummary key={entry.id} entry={entry} />)
            )}
          </>
        )}
        <PageSelector onChange={setPage} page={page} />
      </Level>
    </div>
  )
}

Entries.getLayout = function getLayout(page: NextPage) {
  return <Layout>{page}</Layout>
}

export default Entries
