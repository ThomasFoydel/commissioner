import { useQuery } from '@apollo/client'
import { NextPage } from 'next'
import { useRouter } from 'next/router'
import { H, Level } from 'react-accessible-headings'

import { makeUserEntriesQuery } from '../../../apollo/queries'
import EntrySorter from '../../../components/EntrySorter'
import EntrySummary from '../../../components/EntrySummary'
import LoadingDots from '../../../components/LoadingDots'
import PageSelector from '../../../components/PageSelector'
import TypeOut from '../../../components/TypeOut'
import { getListQuery, updateListQuery } from '../../../utils/listQuery'
import Layout from '../../layouts/CRT'

const UserEntries = () => {
  const router = useRouter()
  const userId = String(router.query.userId).toLowerCase()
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
          order={order}
          direction={direction}
          perPage={perPage}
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
