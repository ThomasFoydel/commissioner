import { create as ipfsHttpClient } from 'ipfs-http-client'

const token = process.env.FILEBASE_TOKEN

if (!token) {
  throw new Error('FILEBASE_TOKEN is not configured')
}

const ipfs = ipfsHttpClient({
  url: 'https://rpc.filebase.io',
  headers: { authorization: `Bearer ${token}` },
})

export default ipfs
