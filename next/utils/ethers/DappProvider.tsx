import { DAppProvider } from '@usedapp/core'
import React, { FC, PropsWithChildren } from 'react'

const sepolia = {
  chainId: 11155111,
  chainName: 'Sepolia',
  isTestChain: true,
  isLocalChain: false,
  multicallAddress: '0xD7F33bCdb21b359c8ee6F0251d30E94832baAd07',
  getExplorerAddressLink: (address: string) => `https://sepolia.etherscan.io/address/${address}`,
  getExplorerTransactionLink: (tx: string) => `https://sepolia.etherscan.io/tx/${tx}`,
}

const config = {
  readOnlyChainId: 11155111,
  readOnlyUrls: {
    [11155111]: 'https://ethereum-sepolia-rpc.publicnode.com',
  },
  networks: [sepolia],
}

const DappProvider: FC = ({ children }: PropsWithChildren<{}>) => (
  <DAppProvider config={config}>{children}</DAppProvider>
)

export default DappProvider
