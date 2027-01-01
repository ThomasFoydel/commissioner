import { useRouter } from 'next/router'

import { getDisplayModePath } from '../../utils/displayMode'

const DisplayModeSwitch = () => {
  const router = useRouter()
  const pathname = router.asPath.split(/[?#]/, 1)[0]
  const terminalMode = pathname === '/terminal' || pathname.startsWith('/terminal/')

  return (
    <button
      type="button"
      role="switch"
      aria-checked={terminalMode}
      aria-label={`Switch to ${terminalMode ? 'graphical' : 'terminal'} display`}
      className="display-mode-switch"
      onClick={() => void router.push(getDisplayModePath(router.asPath))}
    >
      <span className="button">
        <span className="light" />
        <span className="dots" />
        <span className="shine" />
        <span className="shadow" />
      </span>
    </button>
  )
}

export default DisplayModeSwitch
