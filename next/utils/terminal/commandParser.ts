import { ParsedCommand } from './commandTypes'

export const parseCommand = (input: string): ParsedCommand => {
  const raw = input.trim()
  const normalized = raw.toLowerCase()
  const [name = '', ...args] = raw.split(/\s+/)

  return { name: name.toLowerCase(), args, raw, normalized }
}
