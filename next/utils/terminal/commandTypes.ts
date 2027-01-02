import { TerminalRoute } from './router/types'

export interface ParsedCommand {
  name: string
  args: string[]
  raw: string
  normalized: string
}

type AsyncAction = (...args: never[]) => void | Promise<void>
type TextAction = (value: string) => void | Promise<void>
export type CommissionSearchField = 'prompt' | 'id' | 'address'
type PageAction = (page: number) => void | Promise<void>

export interface TerminalCommandContext {
  page: string
  route: TerminalRoute
  printLine: (content: string) => void
  printState: () => void
  stateVals: {
    selectedUser?: User | null
    selectedCommission?: Commission
    selectedEntry?: Entry
    [key: string]: unknown
  }
  clear: () => void
  homePage: () => void
  returnToPreviousPage: () => void
  forwardPage: () => void
  canGoForward: boolean
  openIpfs: (path: string) => void
  commissionDetails: PageAction
  navigateWorkflow: (workflow: Extract<TerminalRoute, { name: 'workflow' }>['workflow']) => void
  setPromptPath: (path: string) => void
  setEntryPath: (path: string) => void
  loading: (value: boolean) => void
  handleReward: TextAction
  handleMinTime: TextAction
  handleCommissionInput: TextAction
  createEntryPage: AsyncAction
  confirmEntry: TextAction
  viewEntries: AsyncAction
  entryDetails: TextAction
  startVote: AsyncAction
  voteAmountInput: TextAction
  confirmVoteInput: TextAction
  sortCommissions: TextAction
  searchCommissions: (value: string, field?: CommissionSearchField) => void | Promise<void>
  commissionsDirection: TextAction
  commissionsNext: AsyncAction
  commissionsBack: AsyncAction
  commissionsPageSelect: PageAction
  cancelCommission: AsyncAction
  chooseWinner: AsyncAction
  entriesSort: TextAction
  entriesDirection: TextAction
  entriesNextPage: AsyncAction
  entriesBackPage: AsyncAction
  entriesPageSelect: PageAction
  displayUserProfile: (user?: string) => void | Promise<void>
  handleIPFSInput: (
    command: string,
    printLine: (content: string) => void,
    setPath: (path: string) => void,
    loading: (value: boolean) => void
  ) => Promise<boolean>
  handleEntryIpfs: (
    command: string,
    setPath: (path: string) => void,
    loading: (value: boolean) => void,
    printLine: (content: string) => void
  ) => Promise<boolean>
  displayCommissionDetailsById: (id: string) => void | Promise<void>
  displayEntryById: (id: string) => void | Promise<void>
  displayUserCommissions: (user: User) => void
  addReward: TextAction
  tipWinner: TextAction
  tipCommissioner: TextAction
  viewEntryAuthor: AsyncAction
}

export type WorkflowCommandContext = Pick<
  TerminalCommandContext,
  | 'printLine'
  | 'navigateWorkflow'
  | 'setPromptPath'
  | 'loading'
  | 'handleIPFSInput'
  | 'handleReward'
  | 'handleMinTime'
  | 'handleCommissionInput'
  | 'createEntryPage'
  | 'setEntryPath'
  | 'handleEntryIpfs'
  | 'confirmEntry'
  | 'startVote'
  | 'voteAmountInput'
  | 'confirmVoteInput'
  | 'addReward'
  | 'tipWinner'
  | 'tipCommissioner'
  | 'cancelCommission'
  | 'chooseWinner'
  | 'viewEntries'
  | 'entryDetails'
  | 'viewEntryAuthor'
  | 'searchCommissions'
>

export interface TerminalCommand {
  name: string
  aliases?: string[]
  description: string
  acceptsArgs?: boolean
  pages?: string[]
  execute: (command: ParsedCommand, context: TerminalCommandContext) => void | Promise<void>
}

export type TerminalCommandRegistry = Record<string, TerminalCommand>
