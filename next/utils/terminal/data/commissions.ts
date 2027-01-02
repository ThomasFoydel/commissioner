import { gql } from '@apollo/client'
import { DocumentNode } from 'graphql'

import { client } from '../../../apollo/client'
import { comDetails } from '../../../apollo/queries'
import { getIpfsText } from '../../ipfs/client'

export const addCommissionPromptContent = async (commissions: Commission[]) => {
  const commissionsWithIps = await Promise.all(
    commissions.map(async (com: Commission) => {
      const ipfsData = await getIpfsText(com.prompt)
      return { ...com, content: ipfsData }
    })
  )
  return commissionsWithIps
}

export const fetchCommissions = async (getCommissionsQuery: DocumentNode, user?: User) => {
  const q = {
    query: getCommissionsQuery,
    fetchPolicy: 'no-cache',
  }
  if (user) q['variables'] = { userId: user.id }
  const res = await client.query(q as any)
  const commissions = res?.data?.commissions
  const commissionsWithPromptContent = await addCommissionPromptContent(commissions)
  return commissionsWithPromptContent
}

export const fetchCommission = async (comId: string) => {
  const res = await client.query({
    query: comDetails,
    variables: { comId },
    fetchPolicy: 'no-cache',
  })
  const commission = res?.data?.commission
  if (commission) {
    const ipfsData = await getIpfsText(commission.prompt)
    return { ...commission, content: ipfsData }
  }
}

export const makeCommissionQuery = (
  order: string,
  direction: string,
  page: number,
  perPage: number,
  user?: User
) => {
  const noOrder = order === 'none'
  const orderField = order === 'created' ? 'timestamp' : order
  const orderText = noOrder ? '' : `orderBy: ${orderField}, orderDirection: ${direction},`
  const paginationText = `skip: ${perPage * page}, first: ${perPage}`
  const userArg = user ? `where: {commissioner: $userId},` : ''
  const args = `(${userArg}${orderText}${paginationText})`
  const userArgTypes = user ? '($userId: String)' : ''
  return gql`
    query getCommissions${userArgTypes} {
      commissions${args} {
        id
        canBeCancelled
        commissioner {
          id
        }
        submittedEntries {
          id
          author {
              id
          }
          voteAmount
          ipfsPath
          timestamp
        }
        entryCount
        prompt
        winningAuthor {
          id
        }
        reward
        timestamp
        minTime
        active
      }
    }
  `
}

export const searchCommissions = async (
  search: string,
  user?: User,
  field?: 'prompt' | 'id' | 'address'
) => {
  const term = search.trim().toLowerCase()
  if (!term) return []

  const perPage = 100
  const results: Commission[] = []

  for (let page = 0; ; page++) {
    const commissions = await fetchCommissions(
      makeCommissionQuery('created', 'desc', page, perPage, user),
      user
    )
    results.push(
      ...commissions.filter((commission) => {
        const matches = {
          id: commission.id.toLowerCase().includes(term),
          address: commission.commissioner.id.toLowerCase().includes(term),
          prompt: commission.content.toLowerCase().includes(term),
        }
        return field ? matches[field] : Object.values(matches).some(Boolean)
      })
    )
    if (commissions.length < perPage) break
  }

  return results
}
