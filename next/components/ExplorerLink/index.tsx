import { useEthers } from '@usedapp/core'

import { truncate } from '../../utils'
import TypeOut from '../TypeOut'

const ExplorerLink = ({ tx, label }: { tx: string; label?: string }) => {
  const { chainId } = useEthers()
  const explorerUrl =
    Number(chainId) === 11155111 ? `https://sepolia.etherscan.io/tx/${tx}` : undefined

  return (
    <>
      {explorerUrl && (
        <a
          target="_blank"
          rel="noopener noreferrer"
          href={explorerUrl}
          style={{
            textOverflow: 'ellipsis',
            width: '100%',
            display: 'block',
            overflow: 'hidden',
          }}
        >
          <TypeOut>{label ? label : truncate(tx)}</TypeOut>
        </a>
      )}
    </>
  )
}

export default ExplorerLink
