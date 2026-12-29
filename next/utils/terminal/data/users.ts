import { client } from '../../../apollo/client'
import { userProfileQuery } from '../../../apollo/queries'

export const getUser = async (user: string) => {
  const res = await client.query({ query: userProfileQuery, variables: { id: user.toLowerCase() } })
  return res?.data?.user
}
