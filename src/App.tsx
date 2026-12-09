import { lazy, Suspense, useEffect, useState } from 'react'
import Nav from './components/Nav'
import Hero from './components/Hero'
import AboutSection from './components/AboutSection'
import AgentsSection from './components/AgentsSection'
import MapsSection from './components/MapsSection'
import StrategyPromo from './components/StrategyPromo'
import MetaPromo from './components/MetaPromo'
import ArsenalSection from './components/ArsenalSection'
import RanksSection from './components/RanksSection'
import DownloadSection from './components/DownloadSection'
import Footer from './components/Footer'
import { useReveal } from './hooks/useReveal'

const BoardPage = lazy(() => import('./components/BoardPage'))
const MetaPage = lazy(() => import('./components/MetaPage'))

function RouteFallback() {
  return (
    <div className="route-loading" role="status" aria-live="polite">
      Cargando…
    </div>
  )
}

export type AgentRequest = { name: string; id: number }

function readRoute() {
  const hash = window.location.hash
  return hash.startsWith('#/') ? hash.slice(2).split(/[/?]/)[0] : ''
}

export default function App() {
  useReveal()
  const [route, setRoute] = useState(readRoute)
  const [agentRequest, setAgentRequest] = useState<AgentRequest | null>(null)

  useEffect(() => {
    function onHashChange() {
      setRoute(readRoute())
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [route])

  function openAgent(name: string) {
    setAgentRequest({ name, id: Date.now() })
  }

  if (route === 'tablero') {
    return (
      <Suspense fallback={<RouteFallback />}>
        <BoardPage />
      </Suspense>
    )
  }

  if (route === 'meta') {
    return (
      <Suspense fallback={<RouteFallback />}>
        <MetaPage />
      </Suspense>
    )
  }

  return (
    <div className="page">
      <Nav />
      <main>
        <Hero onOpenAgent={openAgent} />
        <AboutSection />
        <AgentsSection agentRequest={agentRequest} />
        <MapsSection />
        <StrategyPromo />
        <MetaPromo />
        <ArsenalSection />
        <RanksSection />
        <DownloadSection />
      </main>
      <Footer />
    </div>
  )
}
