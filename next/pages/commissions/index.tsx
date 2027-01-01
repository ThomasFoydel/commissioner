import { useQuery } from '@apollo/client'
import { NextPage } from 'next'
import Link from 'next/link'
import { useRouter } from 'next/router'
import React from 'react'
import { H, Level } from 'react-accessible-headings'

import CommissionSorter from '../../components/CommissionSorter'
import CommissionSummary from '../../components/CommissionSummary'
import PageSelector from '../../components/PageSelector'
import TypeOut from '../../components/TypeOut'
import { getListQuery, updateListQuery } from '../../utils/listQuery'
import { makeCommissionQuery } from '../../utils/terminal/data/commissions'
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
  const setPage = (update: (page: number) => number) =>
    void updateListQuery(router, { page: String(update(page) + 1) })
  const setOrder = (sort: string) => void updateListQuery(router, { sort, page: '1' })
  const setDirection = (value: string) =>
    void updateListQuery(router, { direction: value, page: '1' })
  const setPerPage = (value: number) => void updateListQuery(router, { perPage: value, page: '1' })

  const { data, loading } = useQuery(makeCommissionQuery(order, direction, page, perPage))
  const commissions = data?.commissions

  return (
    <div>
      <H>
        <TypeOut>COMMISSIONS</TypeOut>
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
        <PageSelector onChange={setPage} page={page} />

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
