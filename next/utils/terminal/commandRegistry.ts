import { parseCommand } from './commandParser'
import {
  ParsedCommand,
  TerminalCommand,
  TerminalCommandContext,
  TerminalCommandRegistry,
} from './commandTypes'

export const createCommandRegistry = (commands: TerminalCommand[]): TerminalCommandRegistry =>
  commands.reduce<TerminalCommandRegistry>((registry, command) => {
    ;[command.name, ...(command.aliases || [])].forEach((name) => {
      const key = name.trim().toLowerCase()
      if (!key) throw new Error('Terminal command names cannot be empty')
      if (registry[key]) throw new Error(`Duplicate terminal command: ${key}`)
      registry[key] = command
    })
    return registry
  }, {})

export const dispatchCommand = async (
  input: string,
  registry: TerminalCommandRegistry,
  context: TerminalCommandContext
): Promise<boolean> => {
  const parsed = parseCommand(input)
  const commandName = Object.keys(registry)
    .filter(
      (name) =>
        parsed.normalized === name ||
        (registry[name].acceptsArgs && parsed.normalized.startsWith(`${name} `))
    )
    .sort((a, b) => b.length - a.length)[0]

  if (!commandName) return false

  const command = registry[commandName]
  if (command.pages && !command.pages.includes(context.page)) return false

  const resolvedCommand: ParsedCommand = {
    ...parsed,
    name: command.name,
    args: parsed.raw.slice(commandName.length).trim().split(/\s+/).filter(Boolean),
  }

  await command.execute(resolvedCommand, context)
  return true
}
