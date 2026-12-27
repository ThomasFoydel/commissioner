import { useQuery } from '@apollo/client'
import { NextPage } from 'next'
import Link from 'next/link'
import { useRouter } from 'next/router'
import React from 'react'

import { contributionDetails } from '../../apollo/queries'
import ExplorerLink from '../../components/ExplorerLink'
import InterplanetaryContent from '../../components/InterplanetaryContent'
import LoadingDots from '../../components/LoadingDots'
import TypeOut from '../../components/TypeOut'
import { truncate } from '../../utils'
import Layout from '../layouts/CRT'

const ContributionDetails = () => {
  const router = useRouter()
  const { contributionId, loading } = router.query
  const res = useQuery(contributionDetails, { variables: { contributionId } })
  const contribution = res?.data?.contribution

  if (!loading && contribution === undefined) {
    return <TypeOut>NO DATA FOUND FOR CONTRIBUTION {contributionId}</TypeOut>
  }
  if (contribution === undefined) return <LoadingDots />

  const { id, author, entry, total, transactionHashes, vote } = contribution

  return (
    <div className="m-2 p-2 crt-border rounded-sm">
      <TypeOut>CONTRIBUTION {truncate(id)}</TypeOut>
      <Link href={`/user/${vote.voter.id}`}>
        <TypeOut>CONTRIBUTOR {vote.voter.id}</TypeOut>
      </Link>
      <TypeOut>TOTAL {total}</TypeOut>

      <Link href={`/user/${author.id}`}>
        <div className="m-2 p-2 crt-border rounded-sm">
          <TypeOut>AUTHOR {author.id}</TypeOut>
          <div>
            <TypeOut>CONTENT</TypeOut>
            <InterplanetaryContent path={entry.ipfsPath} maxChars={1500} />
          </div>
        </div>
      </Link>

      <Link href={`/commission/${vote.commission.id}`}>
        <div className="m-2 p-2 crt-border rounded-sm">
          <TypeOut>COMMISSION {vote.commission.id}</TypeOut>
          <div>
            <TypeOut>PROMPT</TypeOut>
            <InterplanetaryContent path={vote.commission.prompt} maxChars={3000} />
          </div>
        </div>
      </Link>

      <div className="m-2 p-2 crt-border rounded-sm">
        <TypeOut>TRANSACTION HASHES</TypeOut>
        {transactionHashes.map((hash: string) => (
          <ExplorerLink key={hash} tx={hash} />
        ))}
      </div>
    </div>
  )
}

ContributionDetails.getLayout = function getLayout(page: NextPage) {
  return <Layout>{page}</Layout>
}

export default ContributionDetails
