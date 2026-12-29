import { gql } from '@apollo/client'

export const makeEntriesQuery = (
  field: string,
  direction: string,
  page: number,
  perPage: number,
  selectedUser?: User
) => {
  const noSort = field === 'none'
  let fieldName = field === 'created' ? 'timestamp' : field === 'vote' ? 'voteAmount' : field
  const sortText = noSort ? '' : `orderBy: ${fieldName}, orderDirection: ${direction}, `
  const paginationText = `skip: ${perPage * page}, first: ${perPage}, `
  const argType = selectedUser ? '$userId' : '$id'
  const queryArg = selectedUser ? '{ author: $userId }' : '{ commission: $id }'
  return gql`
        query getEntries(${argType}: String) {
            entries(${sortText}${paginationText}where: ${queryArg}) {
                id
                timestamp
                contributions {
                    id
                    transactionHashes
                    author {
                        id
                    }
                    total
                    vote {
                        voter {
                            id
                        }
                    }
                }
                author {
                    id
                }
                voteAmount
                ipfsPath
            }
        }
    `
}
