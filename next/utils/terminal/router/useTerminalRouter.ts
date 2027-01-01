import { useRouter as useNextRouter } from 'next/router'
import { useCallback, useEffect, useState } from 'react'

import { isSameRoute, pathToRoute, routeToPath } from './paths'
import { TerminalRoute, TerminalRouter } from './types'

const DEFAULT_ROUTE: TerminalRoute = { name: 'home' }

export const useTerminalRouter = (initialRoute: TerminalRoute = DEFAULT_ROUTE): TerminalRouter => {
  const nextRouter = useNextRouter()
  const [history, setHistory] = useState<TerminalRoute[]>([initialRoute])
  const [forwardHistory, setForwardHistory] = useState<TerminalRoute[]>([])
  const [ready, setReady] = useState(false)
  const current = history[history.length - 1]

  const syncFromUrl = useCallback((url: string) => {
    const route = pathToRoute(url)
    if (!route) return

    setHistory((previous) => {
      if (isSameRoute(previous[previous.length - 1], route)) return previous
      const existingIndex = previous.map((item) => isSameRoute(item, route)).lastIndexOf(true)
      if (existingIndex >= 0) {
        setForwardHistory((future) => [...previous.slice(existingIndex + 1), ...future])
        return previous.slice(0, existingIndex + 1)
      }
      setForwardHistory((future) => {
        if (future.length && isSameRoute(future[0], route)) return future.slice(1)
        return []
      })
      return [...previous, route]
    })
  }, [])

  useEffect(() => {
    if (!nextRouter.isReady || ready) return
    setHistory([pathToRoute(nextRouter.asPath) || initialRoute])
    setForwardHistory([])
    setReady(true)
  }, [nextRouter.isReady, nextRouter.asPath, ready, initialRoute])

  useEffect(() => {
    if (!ready) return
    nextRouter.events.on('routeChangeComplete', syncFromUrl)
    return () => nextRouter.events.off('routeChangeComplete', syncFromUrl)
  }, [ready, nextRouter.events, syncFromUrl])

  const updateUrl = useCallback(
    (route: TerminalRoute) => {
      const path = routeToPath(route)
      if (nextRouter.asPath !== path) {
        void nextRouter.push(path, undefined, { shallow: true, scroll: false })
      }
    },
    [nextRouter]
  )

  const navigate = useCallback(
    (route: TerminalRoute) => {
      if (ready && !isSameRoute(current, route)) updateUrl(route)
    },
    [ready, current, updateUrl]
  )

  const back = useCallback((): TerminalRoute => {
    if (history.length > 1) {
      const previous = history[history.length - 2]
      void nextRouter.back()
      return previous
    }
    updateUrl(DEFAULT_ROUTE)
    return DEFAULT_ROUTE
  }, [history, nextRouter, updateUrl])

  const forward = useCallback(() => {
    if (typeof window !== 'undefined') window.history.forward()
  }, [])

  const home = useCallback(() => updateUrl(DEFAULT_ROUTE), [updateUrl])

  return {
    current,
    navigate,
    back,
    forward,
    canGoForward: forwardHistory.length > 0,
    home,
    history,
    ready,
  }
}
