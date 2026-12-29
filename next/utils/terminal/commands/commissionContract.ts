import { Contract, Signer } from 'ethers'
import { Interface } from 'ethers/lib/utils'

import commissionAbi from '../../ethers/ABIs/commissionABI.json'

const commissionInterface = new Interface(commissionAbi)

export const getCommissionContract = (address: string, signer: Signer) =>
  new Contract(address, commissionInterface, signer)
