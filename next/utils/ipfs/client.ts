import axios from 'axios'

export const uploadTextToIpfs = async (text: string) => {
  const res = await axios.post('/api/ipfs', { text })
  return res?.data?.path
}

export const readTextFromIpfs = async (path: string) => {
  const res = await axios(`/api/ipfs/${path}`)
  return res?.data?.content
}

export const getIpfsText = async (path: string) => {
  try {
    return await readTextFromIpfs(path)
  } catch (err) {
    return path
  }
}
