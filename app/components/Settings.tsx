'use client'

import { useState, useEffect } from 'react'
import { Save, TestTube, Key, Globe, AlertCircle } from 'lucide-react'
import toast from 'react-hot-toast'

interface AIConfig {
  prompt: string
  model: string
  temperature: number
  maxTokens: number
}

interface JiraConfig {
  url: string
  username: string
  apiToken: string
  projectKey: string
}

export default function Settings() {
  const [aiConfig, setAiConfig] = useState<AIConfig>({
    prompt: `You are an expert QA engineer. Generate comprehensive test cases based on the provided requirements. 

For each test case, provide:
- Test Scenario: High-level scenario description
- Module: Functional area/module name
- Test Case ID: Unique identifier (format: TC_MODULE_XXX)
- Test Parameter: Specific test data/conditions
- Precondition: Prerequisites for test execution
- Description: Detailed test case description
- Postcondition: Expected state after test execution
- Steps to Execute: Detailed step-by-step instructions
- Expected Results: Specific expected outcomes

Ensure test cases cover:
- Happy path scenarios
- Edge cases and boundary conditions
- Error handling and negative scenarios
- Security considerations where applicable

Format the output as structured test cases with clear, actionable steps.`,
    model: 'gemini-1.5-flash',
    temperature: 0.7,
    maxTokens: 2000
  })

  const [jiraConfig, setJiraConfig] = useState<JiraConfig>({
    url: '',
    username: '',
    apiToken: '',
    projectKey: ''
  })

  const [activeTab, setActiveTab] = useState<'ai' | 'connectors'>('ai')
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    // Load saved configurations from localStorage
    const savedAiConfig = localStorage.getItem('aiConfig')
    const savedJiraConfig = localStorage.getItem('jiraConfig')
    
    if (savedAiConfig) {
      setAiConfig(JSON.parse(savedAiConfig))
    }
    if (savedJiraConfig) {
      setJiraConfig(JSON.parse(savedJiraConfig))
    }
  }, [])

  const saveAiConfig = async () => {
    setIsSaving(true)
    try {
      localStorage.setItem('aiConfig', JSON.stringify(aiConfig))
      toast.success('AI configuration saved successfully!')
    } catch (error) {
      toast.error('Failed to save AI configuration')
    } finally {
      setIsSaving(false)
    }
  }

  const saveJiraConfig = async () => {
    setIsSaving(true)
    try {
      localStorage.setItem('jiraConfig', JSON.stringify(jiraConfig))
      toast.success('Jira configuration saved successfully!')
    } catch (error) {
      toast.error('Failed to save Jira configuration')
    } finally {
      setIsSaving(false)
    }
  }

  const testJiraConnection = async () => {
    if (!jiraConfig.url || !jiraConfig.username || !jiraConfig.apiToken) {
      toast.error('Please fill in all Jira configuration fields')
      return
    }

    toast.loading('Testing Jira connection...')
    
    try {
      // Mock connection test - replace with actual API call
      await new Promise(resolve => setTimeout(resolve, 2000))
      toast.success('Jira connection successful!')
    } catch (error) {
      toast.error('Failed to connect to Jira')
    }
  }

  const resetAiConfig = () => {
    setAiConfig({
      prompt: `You are an expert QA engineer. Generate comprehensive test cases based on the provided requirements. 

For each test case, provide:
- Test Scenario: High-level scenario description
- Module: Functional area/module name
- Test Case ID: Unique identifier (format: TC_MODULE_XXX)
- Test Parameter: Specific test data/conditions
- Precondition: Prerequisites for test execution
- Description: Detailed test case description
- Postcondition: Expected state after test execution
- Steps to Execute: Detailed step-by-step instructions
- Expected Results: Specific expected outcomes

Ensure test cases cover:
- Happy path scenarios
- Edge cases and boundary conditions
- Error handling and negative scenarios
- Security considerations where applicable

Format the output as structured test cases with clear, actionable steps.`,
      model: 'gemini-1.5-flash',
      temperature: 0.7,
      maxTokens: 2000
    })
    toast.success('AI configuration reset to defaults')
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Settings</h1>
        <p className="text-gray-600">Configure AI settings and external integrations</p>
      </div>

      {/* Tab Navigation */}
      <div className="mb-6">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab('ai')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'ai'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <TestTube className="h-4 w-4 inline mr-2" />
              AI Config
            </button>
            <button
              onClick={() => setActiveTab('connectors')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'connectors'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <Globe className="h-4 w-4 inline mr-2" />
              Connectors
            </button>
          </nav>
        </div>
      </div>

      {/* AI Configuration Tab */}
      {activeTab === 'ai' && (
        <div className="card">
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-2">AI Configuration</h2>
            <p className="text-gray-600">Customize the AI prompt and model settings for test case generation</p>
          </div>

          <div className="space-y-6">
            {/* Model Settings */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Model</label>
                <select
                  value={aiConfig.model}
                  onChange={(e) => setAiConfig({...aiConfig, model: e.target.value})}
                  className="input-field"
                >
                  <option value="gemini-pro">Gemini Pro</option>
                  <option value="gemini-pro-vision">Gemini Pro Vision</option>
                  <option value="gemini-2.0-flash-exp">Gemini 2.0 Flash (Experimental)</option>
                  <option value="gemini-1.5-pro">Gemini 1.5 Pro</option>
                  <option value="gemini-1.5-flash">Gemini 1.5 Flash</option>
                  <option value="gemini-1.0-pro">Gemini 1.0 Pro</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Temperature</label>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={aiConfig.temperature}
                  onChange={(e) => setAiConfig({...aiConfig, temperature: parseFloat(e.target.value)})}
                  className="w-full"
                />
                <div className="text-xs text-gray-500 mt-1">{aiConfig.temperature}</div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Max Tokens</label>
                <input
                  type="number"
                  value={aiConfig.maxTokens}
                  onChange={(e) => setAiConfig({...aiConfig, maxTokens: parseInt(e.target.value)})}
                  className="input-field"
                  min="100"
                  max="4000"
                />
              </div>
            </div>

            {/* Prompt Configuration */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium text-gray-700">AI Prompt</label>
                <button
                  onClick={resetAiConfig}
                  className="text-sm text-primary-600 hover:text-primary-700"
                >
                  Reset to Default
                </button>
              </div>
              <textarea
                value={aiConfig.prompt}
                onChange={(e) => setAiConfig({...aiConfig, prompt: e.target.value})}
                className="input-field h-64 resize-none"
                placeholder="Enter your custom prompt for AI test case generation..."
              />
              <p className="text-xs text-gray-500 mt-1">
                This prompt will be used every time you generate test cases. Customize it to control the AI's behavior and output format.
              </p>
            </div>

            {/* Save Button */}
            <div className="flex justify-end">
              <button
                onClick={saveAiConfig}
                disabled={isSaving}
                className="btn-primary flex items-center space-x-2 disabled:opacity-50"
              >
                <Save className="h-4 w-4" />
                <span>{isSaving ? 'Saving...' : 'Save AI Config'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Connectors Tab */}
      {activeTab === 'connectors' && (
        <div className="space-y-6">
          {/* Jira Configuration */}
          <div className="card">
            <div className="mb-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-2">Jira Integration</h2>
              <p className="text-gray-600">Connect to Jira to sync test cases and manage test execution</p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Jira URL</label>
                <input
                  type="url"
                  value={jiraConfig.url}
                  onChange={(e) => setJiraConfig({...jiraConfig, url: e.target.value})}
                  placeholder="https://your-domain.atlassian.net"
                  className="input-field"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Username/Email</label>
                  <input
                    type="email"
                    value={jiraConfig.username}
                    onChange={(e) => setJiraConfig({...jiraConfig, username: e.target.value})}
                    placeholder="your-email@company.com"
                    className="input-field"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Project Key</label>
                  <input
                    type="text"
                    value={jiraConfig.projectKey}
                    onChange={(e) => setJiraConfig({...jiraConfig, projectKey: e.target.value})}
                    placeholder="PROJ"
                    className="input-field"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">API Token</label>
                <div className="relative">
                  <input
                    type="password"
                    value={jiraConfig.apiToken}
                    onChange={(e) => setJiraConfig({...jiraConfig, apiToken: e.target.value})}
                    placeholder="Your Jira API token"
                    className="input-field pr-10"
                  />
                  <Key className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Generate an API token from your Jira account settings
                </p>
              </div>

              <div className="flex items-center space-x-4">
                <button
                  onClick={testJiraConnection}
                  className="btn-secondary flex items-center space-x-2"
                >
                  <Globe className="h-4 w-4" />
                  <span>Test Connection</span>
                </button>
                
                <button
                  onClick={saveJiraConfig}
                  disabled={isSaving}
                  className="btn-primary flex items-center space-x-2 disabled:opacity-50"
                >
                  <Save className="h-4 w-4" />
                  <span>{isSaving ? 'Saving...' : 'Save Jira Config'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Additional Connectors Placeholder */}
          <div className="card">
            <div className="text-center py-8">
              <Globe className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-800 mb-2">More Integrations Coming Soon</h3>
              <p className="text-gray-600 mb-4">
                We're working on adding more connectors for popular testing and project management tools.
              </p>
              <div className="flex justify-center space-x-4 text-sm text-gray-500">
                <span>• Azure DevOps</span>
                <span>• Polarian</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Configuration Status */}
      <div className="card mt-6">
        <div className="flex items-start space-x-3">
          <AlertCircle className="h-5 w-5 text-blue-500 mt-0.5" />
          <div>
            <h3 className="font-medium text-gray-800 mb-1">Configuration Status</h3>
            <div className="space-y-2 text-sm text-gray-600">
              <div className="flex items-center space-x-2">
                <div className={`w-2 h-2 rounded-full ${aiConfig.prompt ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                <span>AI Configuration: {aiConfig.prompt ? 'Configured' : 'Not configured'}</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className={`w-2 h-2 rounded-full ${jiraConfig.url && jiraConfig.username && jiraConfig.apiToken ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                <span>Jira Integration: {jiraConfig.url && jiraConfig.username && jiraConfig.apiToken ? 'Connected' : 'Not connected'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
