import axios from 'axios'
import { textLine, textWord } from 'crt-terminal'
import { formatEther } from 'ethers/lib/utils'

import { timeStringFromSeconds } from '../time/format'

const truncateTerminalContent = (content: string) =>
  content.length > 1000 ? `${content.slice(0, 1000)}...` : content

export const makeCommissionString = async (
  commission: Commission,
  index: number | null,
  includeDetails: boolean
) => {
  const {
    winningAuthor,
    reward,
    entryCount,
    timestamp,
    content,
    id,
    commissioner,
    minTime,
    active,
    submittedEntries,
  } = commission
  const creation = new Date(Number(timestamp) * 1000)
  const winner = `${winningAuthor ? `\n    WINNING AUTHOR: ${winningAuthor.id}` : ''}`
  const winningEntry = submittedEntries.find((entry) => entry.author.id === winningAuthor?.id)
  const winningEntryContent = winningEntry
    ? (await axios(`/api/ipfs/${winningEntry.ipfsPath}`))?.data?.content
    : ''

  const winningEntryData = winningEntry
    ? `\n    WINNING ENTRY CONTENT: ${truncateTerminalContent(winningEntryContent)}`
    : ''
  const triggerDetails =
    Number(timestamp) + Number(minTime) + 172800 < Date.now() / 1000 && active
      ? 'PUBLIC TRIGGER OPEN'
      : Number(timestamp) + Number(minTime) < Date.now() / 1000 && active
        ? `COMMISSIONER TRIGGER OPEN.\n${timeStringFromSeconds(
            172800 + Number(timestamp) + Number(minTime) - Date.now() / 1000
          )} UNTIL PUBLIC TRIGGER.`
        : `${timeStringFromSeconds(
            Number(timestamp) + Number(minTime) - Date.now() / 1000
          )}UNTIL COMMISSIONER TRIGGER OPENS.\n    ${timeStringFromSeconds(
            172800 + Number(timestamp) + Number(minTime) - Date.now() / 1000
          )}UNTIL PUBLIC TRIGGER OPENS.`

  const details = `
    COMMISSIONER: ${commissioner.id}
    ENTRY COUNT: ${entryCount}
    ${active ? triggerDetails : ''}\n    `

  const displayContent = includeDetails
    ? truncateTerminalContent(content)
    : content.length > 140
      ? `${content.slice(0, 140)}...`
      : content
  const characters = `
${index ? `index ${index}` : ''}
    COMMISION: ${id}
    CREATED: ${creation.toLocaleTimeString()} ${creation.toLocaleDateString()}${
      includeDetails
        ? details
        : `
    `
    }REWARD: ${formatEther(reward)} ETH
    PROMPT: ${displayContent}${winner}${winningEntryData}
`
  return characters
}

export const line = (characters: string) =>
  textLine({
    words: [textWord({ characters })],
  })
