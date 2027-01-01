import type { NextApiRequest, NextApiResponse } from 'next'

import ipfs from '../../../utils/ipfs/server'

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '2mb',
    },
  },
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'POST') {
    const text = req.body?.text
    if (typeof text !== 'string') {
      return res.status(400).json({ status: 'error', message: 'content is invalid' })
    }
    if (!text.length) {
      return res.status(400).json({ status: 'error', message: 'content is empty' })
    }
    if (Buffer.byteLength(text, 'utf8') > 1024 * 1024) {
      return res.status(413).json({ status: 'error', message: 'content exceeds the 1 MB limit' })
    }
    try {
      const { path } = await ipfs.add(text)
      return res
        .status(200)
        .json({ status: 'success', message: 'content uploaded to ipfs successfully', path })
    } catch (err) {
      return res.status(500).json({ status: 'error', message: 'ipfs upload failed' })
    }
  }

  return res.status(400).json({ status: 'error', message: 'method not supported' })
}
