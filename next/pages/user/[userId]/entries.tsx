import { useQuery } from '@apollo/client'
import { NextPage } from 'next'
import { useRouter } from 'next/router'
import { useState } from 'react'
import { H, Level } from 'react-accessible-headings'

import { makeUserEntriesQuery } from '../../../apollo/queries'
import EntrySorter from '../../../components/EntrySorter'
import EntrySummary from '../../../components/EntrySummary'
import LoadingDots from '../../../components/LoadingDots'
import PageSelector from '../../../components/PageSelector'
import TypeOut from '../../../components/TypeOut'
import Layout from '../../layouts/CRT'

const UserEntries = () => {
  const router = useRouter()
  const userId = String(router.query.userId).toLowerCase()
  const [order, setOrder] = useState('created')
  const [direction, setDirection] = useState('asc')
  const [page, setPage] = useState(0)
  const [perPage, setPerPage] = useState(5)

  const { data, loading } = useQuery(makeUserEntriesQuery(order, direction, page, perPage), {
    variables: { userId },
  })
  const entries = data?.entries

  if (!loading && entries === undefined) return <TypeOut>NO ENTRIES FOUND BY USER {userId}</TypeOut>
  if (entries === undefined) return <LoadingDots />

  return (
    <div>
      <H>
        <TypeOut>ALL ENTRIES BY USER {userId}</TypeOut>
      </H>
      <Level>
        <EntrySorter
          onDirectionChange={setDirection}
          onOrderChange={setOrder}
          onPerPageChange={setPerPage}
        />

        {entries &&
          !loading &&
          entries.map((entry: Entry) => <EntrySummary key={entry.id} entry={entry} />)}
        <PageSelector onChange={setPage} page={page} />
      </Level>
    </div>
  )
}

UserEntries.getLayout = function getLayout(page: NextPage) {
  return <Layout>{page}</Layout>
}

export default UserEntries
