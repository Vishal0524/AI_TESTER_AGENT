'use client'

import { FileText, TestTube, Settings, Sparkles } from 'lucide-react'

interface SidebarProps {
  activeTab: string
  setActiveTab: (tab: string) => void
}

export default function Sidebar({ activeTab, setActiveTab }: SidebarProps) {
  const tabs = [
    {
      id: 'generator',
      label: 'AI Test Case Generator',
      icon: Sparkles,
    },
    {
      id: 'suite',
      label: 'Test Suite',
      icon: TestTube,
    },
    {
      id: 'settings',
      label: 'Settings',
      icon: Settings,
    },
  ]

  return (
    <div className="w-64 bg-white shadow-lg border-r border-gray-200">
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center space-x-2">
          <FileText className="h-8 w-8 text-primary-600" />
          <h1 className="text-xl font-bold text-gray-800">Test Case Generator</h1>
        </div>
      </div>
      
      <nav className="mt-6">
        {tabs.map((tab) => {
          const Icon = tab.icon
          const isActive = activeTab === tab.id
          
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center space-x-3 px-6 py-3 text-left transition-colors duration-200 ${
                isActive
                  ? 'bg-primary-50 text-primary-700 border-r-2 border-primary-600'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-800'
              }`}
            >
              <Icon className={`h-5 w-5 ${isActive ? 'text-primary-600' : 'text-gray-400'}`} />
              <span className="font-medium">{tab.label}</span>
            </button>
          )
        })}
      </nav>
    </div>
  )
}
