export type TerminalRoute =
  | { name: 'home' }
  | {
      name: 'commissions'
      userId?: string
      page?: number
      sort?: string
      direction?: string
      perPage?: number
      search?: string
      searchField?: 'prompt' | 'id' | 'address'
    }
  | { name: 'commission'; commissionId: string }
  | {
      name: 'entries'
      commissionId: string
      page?: number
      sort?: string
      direction?: string
      perPage?: number
    }
  | { name: 'entry'; entryId: string }
  | { name: 'profile'; userId: string }
  | {
      name: 'user-entries'
      userId: string
      page?: number
      sort?: string
      direction?: string
      perPage?: number
    }
  | {
      name: 'workflow'
      workflow:
        | 'commission-prompt'
        | 'commission-reward'
        | 'commission-min-time'
        | 'commission-confirm'
    }
  | {
      name: 'workflow'
      workflow: 'entry-content' | 'entry-confirm' | 'add-reward' | 'tip-winner' | 'tip-commissioner'
      commissionId: string
    }
  | { name: 'workflow'; workflow: 'commission-search'; userId?: string }
  | {
      name: 'workflow'
      workflow: 'vote-amount' | 'vote-confirm'
      entryId: string
    }

export interface TerminalRouter {
  ready: boolean
  current: TerminalRoute
  navigate: (route: TerminalRoute) => void
  back: () => TerminalRoute
  forward: () => void
  canGoForward: boolean
  home: () => void
  history: TerminalRoute[]
}
