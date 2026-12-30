import { useEthers } from '@usedapp/core'

import getConfig from '../config'

export default function useGetConfig() {
  const { chainId } = useEthers()
  return getConfig(chainId)
}
