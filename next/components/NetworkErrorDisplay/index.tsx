import { useEthers } from '@usedapp/core'
import React, { useEffect } from 'react'
import { toast } from 'react-toastify'

const NetworkErrorDisplay = () => {
  const { chainId } = useEthers()

  useEffect(() => {
    if (chainId && Number(chainId) !== 11155111)
      toast.error(`chain ${chainId} not supported. connect to Sepolia.`)
  }, [chainId])

  return <></>
}

export default NetworkErrorDisplay
