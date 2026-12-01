import { useEffect, useState } from 'react'
import Landing from './components/Landing'
import Dashboard from './components/Dashboard'

export default function App() {
  const [inApp, setInApp] = useState(() => location.hash.startsWith('#/app'))
  useEffect(() => {
    const on = () => setInApp(location.hash.startsWith('#/app'))
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return inApp ? <Dashboard /> : <Landing />
}
