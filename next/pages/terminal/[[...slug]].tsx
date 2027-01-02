import { useEthers } from '@usedapp/core'
import { useEventQueue } from 'crt-terminal'
import { Contract } from 'ethers'
import { Interface } from 'ethers/lib/utils'
import { useEffect, useRef, useState } from 'react'

import Display, { TerminalDisplayProps } from '../../components/TerminalDisplay'
import useGetConfig from '../../utils/customHooks/useGetConfig'
import factoryABI from '../../utils/ethers/ABIs/factoryABI.json'
import {
  handleDisplayCommissionDetails,
  handleEntryIpfs,
  handleIPFSInput,
} from '../../utils/terminal/commands'
import { line } from '../../utils/terminal/formatting'
import { getRouteScreen } from '../../utils/terminal/router/paths'
import { useTerminalRouter } from '../../utils/terminal/router/useTerminalRouter'
import { useTerminalCommissionActions } from '../../utils/terminal/useTerminalCommissionActions'
import { useTerminalNavigationActions } from '../../utils/terminal/useTerminalNavigationActions'
import { useTerminalPagination } from '../../utils/terminal/useTerminalPagination'
import { useTerminalRefresh } from '../../utils/terminal/useTerminalRefresh'
import { useTerminalRouteRenderer } from '../../utils/terminal/useTerminalRouteRenderer'
import { useTerminalWorkflow } from '../../utils/terminal/useTerminalWorkflow'
import Layout from '../layouts/CRT'

const Terminal = () => {
  const eventQueue = useEventQueue()
  const router = useTerminalRouter()
  const [commissionsDisplayed, setCommissionsDisplayed] = useState<Commission[]>()
  const [displayedEntries, setDisplayedEntries] = useState<Entry[]>()
  const [selectedCommission, setSelectedCommission] = useState<Commission>()
  const [selectedEntry, setSelectedEntry] = useState<Entry>()
  const { print, clear, loading } = eventQueue.handlers
  const [selectedUser, setSelectedUser] = useState<User | null>()

  const printLine = (content: string) => {
    const commandList =
      content.startsWith('commands:') && router.canGoForward && !content.endsWith(', forward')
        ? `${content}, forward`
        : content
    print([line(commandList)])
  }

  useEffect(() => {
    document.getElementById('crt-command-line-input')?.setAttribute('autocomplete', 'off')
  }, [])

  const config = useGetConfig()
  const { account, library, chainId } = useEthers()
  const signer = library && account ? library.getSigner(String(account)) : null
  const hasRequestedSepolia = useRef(false)

  useEffect(() => {
    if (
      !account ||
      chainId === undefined ||
      Number(chainId) === 11155111 ||
      hasRequestedSepolia.current
    ) {
      return
    }

    const ethereum = (window as Window & { ethereum?: unknown }).ethereum as
      | { request: (args: { method: string; params?: unknown[] }) => Promise<unknown> }
      | undefined

    if (!ethereum) return
    hasRequestedSepolia.current = true

    const switchToSepolia = async () => {
      try {
        await ethereum.request({
          method: 'wallet_switchEthereumChain',
          params: [{ chainId: '0xaa36a7' }],
        })
      } catch (error) {
        if ((error as { code?: number }).code !== 4902) {
          console.warn('Unable to switch wallet to Sepolia:', error)
          return
        }

        try {
          await ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [
              {
                chainId: '0xaa36a7',
                chainName: 'Sepolia',
                nativeCurrency: { name: 'Sepolia Ether', symbol: 'ETH', decimals: 18 },
                rpcUrls: ['https://ethereum-sepolia-rpc.publicnode.com'],
                blockExplorerUrls: ['https://sepolia.etherscan.io'],
              },
            ],
          })
        } catch (error) {
          console.warn('Unable to add Sepolia to the wallet:', error)
        }
      }
    }

    void switchToSepolia()
  }, [account, chainId])
  const factoryInterface = new Interface(factoryABI)
  const factoryContract =
    signer && config.factoryAddress
      ? new Contract(config.factoryAddress, factoryInterface, signer)
      : null

  const stateVals = {
    account,
    chainId,
    selectedUser,
    route: router.current.name,
    routeHistory: router.history.map((route) => route.name).join(' > '),
    selectedCommission,
    selectedEntry,
  }
  const printState = () => {
    for (const [key, value] of Object.entries(stateVals)) {
      const displayValue =
        value && typeof value === 'object' && 'id' in value ? value.id : (value ?? 'undefined')
      printLine(`${key}: ${displayValue}`)
    }
  }

  const homePage = () => router.home()
  const openIpfs = (path: string) => {
    window.open(`https://ipfs.io/ipfs/${path}`, '_blank', 'noopener,noreferrer')
  }
  const forwardPage = () => router.forward()
  const displayPage = getRouteScreen(router.current)

  useTerminalRouteRenderer({
    route: router.current,
    ready: router.ready,
    account,
    printLine,
    clear,
    loading,
    setCommissionsDisplayed,
    setDisplayedEntries,
    setSelectedCommission,
    setSelectedEntry,
    setSelectedUser,
    displayCommissionDetails: (commission, isCurrent) =>
      handleDisplayCommissionDetails(printLine, loading, commission, account, isCurrent),
  })

  const returnToPreviousPage = () => {
    if (router.history.length <= 1) {
      router.home()
      return
    }
    if (router.current.name === 'workflow' && router.current.workflow === 'vote-confirm') {
      if (selectedEntry) refetchAndDisplayEntryDetails(false)
      if (selectedEntry) router.navigate({ name: 'entry', entryId: selectedEntry.id })
      return
    }
    if (router.current.name === 'workflow' && router.current.workflow === 'entry-confirm')
      return createEntryPage()
    router.back()
  }

  const displayCommissionDetails = (com: Commission) =>
    handleDisplayCommissionDetails(printLine, loading, com, account)

  const {
    displayCommissionDetailsById,
    displayEntryById,
    viewEntries,
    entryDetails,
    commissionDetails,
    displayUserProfile,
    viewEntryAuthor,
    displayUserCommissions,
  } = useTerminalNavigationActions({
    route: router.current,
    account,
    selectedCommission,
    selectedEntry,
    selectedUser,
    commissionsDisplayed,
    displayedEntries,
    printLine,
    loading,
    clear,
    setSelectedCommission,
    setSelectedEntry,
    setSelectedUser,
    navigate: router.navigate,
  })

  const { refetchAndDisplayEntryDetails, refetchAndDisplayCommission } = useTerminalRefresh({
    selectedCommission,
    selectedEntry,
    displayedEntries,
    setDisplayedEntries,
    setSelectedEntry,
    setSelectedCommission,
    setCommissionsDisplayed,
    clear,
    printLine,
    displayCommissionDetails,
  })

  const {
    setPromptPath,
    setEntryPath,
    navigateWorkflow,
    startVote,
    voteAmountInput,
    confirmVoteInput,
    createEntryPage,
    confirmEntry,
    handleCommissionInput,
    handleReward,
    handleMinTime,
  } = useTerminalWorkflow({
    route: router.current,
    selectedCommissionId: selectedCommission?.id,
    selectedEntryId: selectedEntry?.id,
    selectedEntry,
    selectedCommission,
    account,
    signer,
    navigate: router.navigate,
    printLine,
    loading,
    refetchAndDisplayEntryDetails,
    refetchAndDisplayCommission,
    clear,
    factoryContract,
    isConnected: Boolean(library),
    home: router.home,
    displayCommissionDetailsById,
  })

  const {
    sortCommissions,
    searchCommissions,
    commissionsDirection,
    commissionsNext,
    commissionsBack,
    commissionsPageSelect,
    entriesSort,
    entriesDirection,
    entriesNextPage,
    entriesBackPage,
    entriesPageSelect,
  } = useTerminalPagination({
    route: router.current,
    selectedCommissionId: selectedCommission?.id,
    navigate: router.navigate,
    printLine,
  })

  const { cancelCommission, chooseWinner, addReward, tipWinner, tipCommissioner } =
    useTerminalCommissionActions({
      account,
      selectedCommission,
      signer,
      printLine,
      loading,
      refetchAndDisplayCommission,
    })

  const terminalDisplayProps: TerminalDisplayProps = {
    eventQueue,
    homePage,
    printLine,
    returnToPreviousPage,
    forwardPage,
    openIpfs,
    canGoForward: router.canGoForward,
    page: displayPage,
    route: router.current,
    printState,
    stateVals,
    clear,
    commissionDetails,
    navigateWorkflow: navigateWorkflow,
    setPromptPath,
    loading,
    handleReward,
    handleMinTime,
    handleCommissionInput,
    createEntryPage,
    setEntryPath,
    confirmEntry,
    viewEntries,
    entryDetails,
    startVote,
    voteAmountInput,
    confirmVoteInput,
    sortCommissions,
    searchCommissions,
    commissionsDirection,
    commissionsNext,
    commissionsBack,
    commissionsPageSelect,
    cancelCommission,
    chooseWinner,
    entriesSort,
    entriesDirection,
    entriesNextPage,
    entriesBackPage,
    entriesPageSelect,
    displayUserProfile,
    handleIPFSInput,
    handleEntryIpfs,
    displayCommissionDetailsById,
    displayEntryById,
    displayUserCommissions,
    addReward,
    tipWinner,
    tipCommissioner,
    viewEntryAuthor,
  }

  return <Display props={terminalDisplayProps} />
}

Terminal.getLayout = function getLayout(page) {
  return <Layout>{page}</Layout>
}

export default Terminal
