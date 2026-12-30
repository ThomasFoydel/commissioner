import React, { ReactNode, useEffect, useRef, useState } from 'react'

import TypeOut from '../TypeOut'

const DynamicTypeOut = ({ children }: { children: ReactNode }) => {
  const [content, setContent] = useState(children)
  const latestChildren = useRef(children)
  latestChildren.current = children
  const [needsUpdate, setNeedsUpdate] = useState(false)

  useEffect(() => {
    if (JSON.stringify(children) !== JSON.stringify(content)) {
      setNeedsUpdate(true)
    }
  }, [children, content])

  useEffect(() => {
    setContent(latestChildren.current)
    setNeedsUpdate(false)
  }, [needsUpdate])

  return needsUpdate ? <></> : <TypeOut>{content as any}</TypeOut>
}

export default DynamicTypeOut
