import { WorkflowCommandContext } from '../../commandTypes'
import { TerminalRoute } from '../../router/types'

export const handleWorkflowCommand = async (
  command: string,
  route: TerminalRoute,
  context: WorkflowCommandContext
) => {
  const {
    printLine,
    navigateWorkflow,
    setPromptPath,
    loading,
    handleIPFSInput,
    handleReward,
    handleMinTime,
    handleCommissionInput,
    createEntryPage,
    setEntryPath,
    handleEntryIpfs,
    confirmEntry,
    startVote,
    voteAmountInput,
    confirmVoteInput,
    addReward,
    tipWinner,
    tipCommissioner,
    searchCommissions,
    cancelCommission,
    chooseWinner,
    viewEntries,
    entryDetails,
    viewEntryAuthor,
  } = context
  const normalized = command.toLowerCase().trim()

  if (route.name === 'home' && normalized === 'create') {
    navigateWorkflow('commission-prompt')
    return true
  }

  if (route.name === 'workflow') {
    switch (route.workflow) {
      case 'commission-search': {
        const input = command.trim()
        const match = input.match(/^(prompt|id|address)\s+(.+)$/i)
        const field = match ? (match[1].toLowerCase() as 'prompt' | 'id' | 'address') : undefined
        const query = match ? match[2].trim() : input
        if (!query) {
          printLine('enter a search query, optionally prefixed with prompt, id, or address')
          return true
        }
        await searchCommissions(query, field)
        return true
      }
      case 'commission-prompt': {
        const proceed = await handleIPFSInput(command, printLine, setPromptPath, loading)
        if (proceed) navigateWorkflow('commission-reward')
        return true
      }
      case 'commission-reward':
        await handleReward(command)
        return true
      case 'commission-min-time':
        await handleMinTime(command)
        return true
      case 'commission-confirm':
        await handleCommissionInput(command)
        return true
      case 'entry-content': {
        const proceed = await handleEntryIpfs(command, setEntryPath, loading, printLine)
        if (proceed) navigateWorkflow('entry-confirm')
        return true
      }
      case 'entry-confirm':
        await confirmEntry(command)
        return true
      case 'vote-amount':
        await voteAmountInput(command)
        return true
      case 'vote-confirm':
        await confirmVoteInput(normalized)
        return true
      case 'add-reward':
        await addReward(normalized)
        return true
      case 'tip-winner':
        await tipWinner(normalized)
        return true
      case 'tip-commissioner':
        await tipCommissioner(normalized)
        return true
    }
  }

  if (normalized === 'create entry' && (route.name === 'commission' || route.name === 'entries')) {
    await createEntryPage()
    return true
  }
  if (normalized.includes('view entries') && route.name === 'commission') {
    await viewEntries()
    return true
  }
  if (normalized.includes('entry details') && route.name === 'entries') {
    await entryDetails(normalized)
    return true
  }
  if (route.name === 'entry') {
    if (normalized === 'vote') {
      await startVote()
      return true
    }
    if (normalized === 'view author') {
      await viewEntryAuthor()
      return true
    }
  }
  if (route.name === 'commission') {
    if (normalized.startsWith('cancel')) {
      await cancelCommission()
      return true
    }
    if (normalized.startsWith('select winner')) {
      await chooseWinner()
      return true
    }
    const workflows: Record<string, Extract<TerminalRoute, { name: 'workflow' }>['workflow']> = {
      'add reward': 'add-reward',
      'tip winner': 'tip-winner',
      'tip commissioner': 'tip-commissioner',
    }
    const workflow = Object.entries(workflows).find(([prefix]) => normalized.startsWith(prefix))
    if (workflow) {
      navigateWorkflow(workflow[1])
      return true
    }
  }

  return false
}
