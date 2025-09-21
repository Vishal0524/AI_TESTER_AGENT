'use client'

import { useState } from 'react'
import Sidebar from './components/Sidebar'
import AITestCaseGenerator from './components/AITestCaseGenerator'
import TestSuite from './components/TestSuite'
import Settings from './components/Settings'

export default function Home() {
  const [activeTab, setActiveTab] = useState('generator')

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'generator':
        return <AITestCaseGenerator />
      case 'suite':
        return <TestSuite />
      case 'settings':
        return <Settings />
      default:
        return <AITestCaseGenerator />
    }
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      <main className="flex-1 overflow-auto">
        {renderActiveTab()}
      </main>
    </div>
  )
}
