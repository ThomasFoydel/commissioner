import { useRouter } from 'next/router'
import { ToastContainer } from 'react-toastify'

import DisplayModeSwitch from '../../components/DisplayModeSwitch'
import Header from '../../components/Header'

export default function Layout({ children }) {
  const router = useRouter()
  const pathname = router.asPath.split(/[?#]/, 1)[0]
  const terminalMode = pathname === '/terminal' || pathname.startsWith('/terminal/')

  return (
    <div className={`crt ${terminalMode ? 'crt-terminal' : 'crt-graphical'}`}>
      <DisplayModeSwitch />
      {!terminalMode && <Header />}
      <ToastContainer position="bottom-right" />
      <div className="pixels" />
      {children}
    </div>
  )
}
