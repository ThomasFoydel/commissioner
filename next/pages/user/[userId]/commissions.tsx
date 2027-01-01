import { useQuery } from '@apollo/client'
import { NextPage } from 'next'
import { useRouter } from 'next/router'
import { H, Level } from 'react-accessible-headings'

import { makeCommissionByUserQuery } from '../../../apollo/queries'
import CommissionSorter from '../../../components/CommissionSorter'
import CommissionSummary from '../../../components/CommissionSummary'
import LoadingDots from '../../../components/LoadingDots'
import PageSelector from '../../../components/PageSelector'
import TypeOut from '../../../components/TypeOut'
import { getListQuery, updateListQuery } from '../../../utils/listQuery'
import Layout from '../../layouts/CRT'

const UserCommissions = () => {
  const router = useRouter()
  const userId = String(router.query.userId).toLowerCase()
  const { order, direction, page, perPage } = getListQuery(router, 'created', [
    'reward',
    'entryCount',
    'created',
    'minTime',
    'none',
  ])
  const setPage = (update: (page: number) => number) =>
    void updateListQuery(router, { page: String(update(page) + 1) })
  const setOrder = (sort: string) => void updateListQuery(router, { sort, page: '1' })
  const setDirection = (value: string) =>
    void updateListQuery(router, { direction: value, page: '1' })
  const setPerPage = (value: number) => void updateListQuery(router, { perPage: value, page: '1' })
  const { data, loading } = useQuery(makeCommissionByUserQuery(order, direction, page, perPage), {
    variables: { userId },
  })
  const commissions = data?.commissions
  if (!loading && commissions === undefined) {
    return <TypeOut>NO COMMISSION DATA FOUND FOR USER {userId}</TypeOut>
  }
  if (commissions === undefined) return <LoadingDots />

  return (
    <div>
      <H>
        <TypeOut>ALL COMMISSIONS BY USER {userId}</TypeOut>
      </H>
      <Level>
        <CommissionSorter
          onDirectionChange={setDirection}
          onOrderChange={setOrder}
          onPerPageChange={setPerPage}
          order={order}
          direction={direction}
          perPage={perPage}
        />
        <div>
          {commissions &&
            !loading &&
            commissions.map((commission: Commission) => (
              <CommissionSummary key={commission.id} commission={commission} />
            ))}
        </div>
      </Level>
      <PageSelector onChange={setPage} page={page} />
    </div>
  )
}

UserCommissions.getLayout = function getLayout(page: NextPage) {
  return <Layout>{page}</Layout>
}

export default UserCommissions
