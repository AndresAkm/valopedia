import { useState } from 'react'
import Nav from './components/Nav'
import Hero from './components/Hero'
import AboutSection from './components/AboutSection'
import AgentsSection from './components/AgentsSection'
import MapsSection from './components/MapsSection'
import ArsenalSection from './components/ArsenalSection'
import RanksSection from './components/RanksSection'
import DownloadSection from './components/DownloadSection'
import Footer from './components/Footer'
import { useReveal } from './hooks/useReveal'

export type AgentRequest = { name: string; id: number }

export default function App() {
  useReveal()
  const [agentRequest, setAgentRequest] = useState<AgentRequest | null>(null)

  function openAgent(name: string) {
    setAgentRequest({ name, id: Date.now() })
  }

  return (
    <div className="page">
      <Nav />
      <main>
        <Hero onOpenAgent={openAgent} />
        <AboutSection />
        <AgentsSection agentRequest={agentRequest} />
        <MapsSection />
        <ArsenalSection />
        <RanksSection />
        <DownloadSection />
      </main>
      <Footer />
    </div>
  )
}
