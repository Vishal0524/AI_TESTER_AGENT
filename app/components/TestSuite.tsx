'use client'

import { useState } from 'react'
import { Edit, Trash2, Plus, Search, Filter, Sparkles, Save, X } from 'lucide-react'
import toast from 'react-hot-toast'
import { geminiService, TestCase, AIConfig } from '../services/geminiService'


export default function TestSuite() {
  const [testCases, setTestCases] = useState<(TestCase & { status: 'draft' | 'ready' | 'executed', lastModified: string })[]>([
    {
      id: '1',
      testScenario: 'User Login Validation',
      module: 'Authentication',
      testCaseId: 'TC_AUTH_001',
      testParameter: 'Valid credentials',
      precondition: 'User has valid account',
      description: 'Verify user can login with valid credentials',
      postcondition: 'User is logged in successfully',
      stepsToExecute: [
        'Navigate to login page',
        'Enter valid username',
        'Enter valid password',
        'Click login button'
      ],
      expectedResults: [
        'Login page loads successfully',
        'Username field accepts input',
        'Password field accepts input',
        'User is redirected to dashboard'
      ],
      status: 'ready',
      lastModified: '2024-01-15'
    },
    {
      id: '2',
      testScenario: 'User Login Validation',
      module: 'Authentication',
      testCaseId: 'TC_AUTH_002',
      testParameter: 'Invalid credentials',
      precondition: 'User has invalid account',
      description: 'Verify user cannot login with invalid credentials',
      postcondition: 'User remains on login page',
      stepsToExecute: [
        'Navigate to login page',
        'Enter invalid username',
        'Enter invalid password',
        'Click login button'
      ],
      expectedResults: [
        'Login page loads successfully',
        'Username field accepts input',
        'Password field accepts input',
        'Error message is displayed'
      ],
      status: 'draft',
      lastModified: '2024-01-14'
    }
  ])

  const [editingTestCase, setEditingTestCase] = useState<(TestCase & { status: 'draft' | 'ready' | 'executed', lastModified: string }) | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterModule, setFilterModule] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [showAddForm, setShowAddForm] = useState(false)

  const modules = [...new Set(testCases.map(tc => tc.module))]
  const statuses = ['draft', 'ready', 'executed']

  const filteredTestCases = testCases.filter(tc => {
    const matchesSearch = tc.testCaseId.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         tc.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         tc.testScenario.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesModule = !filterModule || tc.module === filterModule
    const matchesStatus = !filterStatus || tc.status === filterStatus
    return matchesSearch && matchesModule && matchesStatus
  })

  const handleEdit = (testCase: TestCase & { status: 'draft' | 'ready' | 'executed', lastModified: string }) => {
    setEditingTestCase({ ...testCase })
  }

  const handleSave = () => {
    if (!editingTestCase) return

    setTestCases(prev => prev.map(tc => 
      tc.id === editingTestCase.id 
        ? { ...editingTestCase, lastModified: new Date().toISOString().split('T')[0] }
        : tc
    ))
    setEditingTestCase(null)
    toast.success('Test case updated successfully')
  }

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this test case?')) {
      setTestCases(prev => prev.filter(tc => tc.id !== id))
      toast.success('Test case deleted successfully')
    }
  }

  const handleAddNew = () => {
    const newTestCase: TestCase & { status: 'draft' | 'ready' | 'executed', lastModified: string } = {
      id: Math.random().toString(36).substr(2, 9),
      testScenario: '',
      module: '',
      testCaseId: '',
      testParameter: '',
      precondition: '',
      description: '',
      postcondition: '',
      stepsToExecute: [''],
      expectedResults: [''],
      status: 'draft',
      lastModified: new Date().toISOString().split('T')[0]
    }
    setEditingTestCase(newTestCase)
    setShowAddForm(true)
  }

  const handleSaveNew = () => {
    if (!editingTestCase) return

    setTestCases(prev => [...prev, editingTestCase])
    setEditingTestCase(null)
    setShowAddForm(false)
    toast.success('New test case added successfully')
  }

  const enhanceWithAI = async (testCase: TestCase & { status: 'draft' | 'ready' | 'executed', lastModified: string }) => {
    toast.loading('Enhancing test case with AI...')
    
    try {
      // Get AI configuration from localStorage
      const savedAiConfig = localStorage.getItem('aiConfig')
      const aiConfig: AIConfig = savedAiConfig 
        ? JSON.parse(savedAiConfig)
        : {
            prompt: 'Enhance the provided test case with more detailed steps, edge cases, and comprehensive expected results.',
            model: 'gemini-1.5-flash',
            temperature: 0.7,
            maxTokens: 2000
          }

      // Enhance test case using Gemini API
      const enhancedTestCase = await geminiService.enhanceTestCase(testCase, aiConfig)

      setTestCases(prev => prev.map(tc => 
        tc.id === testCase.id 
          ? { 
              ...tc, 
              ...enhancedTestCase,
              lastModified: new Date().toISOString().split('T')[0]
            }
          : tc
      ))
      
      toast.success('Test case enhanced with AI suggestions!')
    } catch (error) {
      toast.error('Failed to enhance test case. Please check your API configuration.')
      console.error('Error enhancing test case:', error)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft': return 'bg-yellow-100 text-yellow-800'
      case 'ready': return 'bg-green-100 text-green-800'
      case 'executed': return 'bg-blue-100 text-blue-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Test Suite</h1>
        <p className="text-gray-600">Manage, edit, and enhance your test cases</p>
      </div>

      {/* Controls */}
      <div className="card mb-6">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex-1 min-w-64">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search test cases..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-field pl-10"
              />
            </div>
          </div>
          
          <select
            value={filterModule}
            onChange={(e) => setFilterModule(e.target.value)}
            className="input-field w-40"
          >
            <option value="">All Modules</option>
            {modules.map(module => (
              <option key={module} value={module}>{module}</option>
            ))}
          </select>
          
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="input-field w-32"
          >
            <option value="">All Status</option>
            {statuses.map(status => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
          
          <button
            onClick={handleAddNew}
            className="btn-primary flex items-center space-x-2"
          >
            <Plus className="h-4 w-4" />
            <span>Add New</span>
          </button>
        </div>
      </div>

      {/* Test Cases List */}
      <div className="space-y-4">
        {filteredTestCases.map((testCase) => (
          <div key={testCase.id} className="card">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-2">
                  <h3 className="text-lg font-semibold text-gray-800">{testCase.testCaseId}</h3>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(testCase.status)}`}>
                    {testCase.status}
                  </span>
                  <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                    {testCase.module}
                  </span>
                </div>
                <p className="text-gray-600 mb-2">{testCase.description}</p>
                <p className="text-sm text-gray-500">Last modified: {testCase.lastModified}</p>
              </div>
              
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => enhanceWithAI(testCase)}
                  className="btn-secondary flex items-center space-x-1 text-sm"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>AI Enhance</span>
                </button>
                <button
                  onClick={() => handleEdit(testCase)}
                  className="btn-secondary flex items-center space-x-1 text-sm"
                >
                  <Edit className="h-4 w-4" />
                  <span>Edit</span>
                </button>
                <button
                  onClick={() => handleDelete(testCase.id)}
                  className="btn-secondary flex items-center space-x-1 text-sm text-red-600 hover:text-red-700"
                >
                  <Trash2 className="h-4 w-4" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <h4 className="font-medium text-gray-700 mb-1">Test Scenario</h4>
                <p className="text-gray-600">{testCase.testScenario}</p>
              </div>
              <div>
                <h4 className="font-medium text-gray-700 mb-1">Test Parameter</h4>
                <p className="text-gray-600">{testCase.testParameter}</p>
              </div>
              <div>
                <h4 className="font-medium text-gray-700 mb-1">Precondition</h4>
                <p className="text-gray-600">{testCase.precondition}</p>
              </div>
              <div>
                <h4 className="font-medium text-gray-700 mb-1">Postcondition</h4>
                <p className="text-gray-600">{testCase.postcondition}</p>
              </div>
            </div>
          </div>
        ))}
        
        {filteredTestCases.length === 0 && (
          <div className="card text-center py-12">
            <p className="text-gray-500">No test cases found matching your criteria</p>
          </div>
        )}
      </div>

      {/* Edit/Add Modal */}
      {editingTestCase && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-800">
                  {showAddForm ? 'Add New Test Case' : 'Edit Test Case'}
                </h2>
                <button
                  onClick={() => {
                    setEditingTestCase(null)
                    setShowAddForm(false)
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Test Case ID</label>
                  <input
                    type="text"
                    value={editingTestCase.testCaseId}
                    onChange={(e) => setEditingTestCase({...editingTestCase, testCaseId: e.target.value})}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Module</label>
                  <input
                    type="text"
                    value={editingTestCase.module}
                    onChange={(e) => setEditingTestCase({...editingTestCase, module: e.target.value})}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Test Scenario</label>
                  <input
                    type="text"
                    value={editingTestCase.testScenario}
                    onChange={(e) => setEditingTestCase({...editingTestCase, testScenario: e.target.value})}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Test Parameter</label>
                  <input
                    type="text"
                    value={editingTestCase.testParameter}
                    onChange={(e) => setEditingTestCase({...editingTestCase, testParameter: e.target.value})}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Precondition</label>
                  <textarea
                    value={editingTestCase.precondition}
                    onChange={(e) => setEditingTestCase({...editingTestCase, precondition: e.target.value})}
                    className="input-field h-20 resize-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Postcondition</label>
                  <textarea
                    value={editingTestCase.postcondition}
                    onChange={(e) => setEditingTestCase({...editingTestCase, postcondition: e.target.value})}
                    className="input-field h-20 resize-none"
                  />
                </div>
              </div>
              
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  value={editingTestCase.description}
                  onChange={(e) => setEditingTestCase({...editingTestCase, description: e.target.value})}
                  className="input-field h-24 resize-none"
                />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Steps to Execute</label>
                  {editingTestCase.stepsToExecute.map((step, index) => (
                    <div key={index} className="flex items-center space-x-2 mb-2">
                      <span className="text-sm text-gray-500 w-6">{index + 1}.</span>
                      <input
                        type="text"
                        value={step}
                        onChange={(e) => {
                          const newSteps = [...editingTestCase.stepsToExecute]
                          newSteps[index] = e.target.value
                          setEditingTestCase({...editingTestCase, stepsToExecute: newSteps})
                        }}
                        className="input-field flex-1"
                      />
                      <button
                        onClick={() => {
                          const newSteps = editingTestCase.stepsToExecute.filter((_, i) => i !== index)
                          setEditingTestCase({...editingTestCase, stepsToExecute: newSteps})
                        }}
                        className="text-red-500 hover:text-red-700"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                  <button
                    onClick={() => setEditingTestCase({...editingTestCase, stepsToExecute: [...editingTestCase.stepsToExecute, '']})}
                    className="btn-secondary text-sm"
                  >
                    <Plus className="h-4 w-4 inline mr-1" />
                    Add Step
                  </button>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Expected Results</label>
                  {editingTestCase.expectedResults.map((result, index) => (
                    <div key={index} className="flex items-center space-x-2 mb-2">
                      <span className="text-sm text-gray-500 w-6">{index + 1}.</span>
                      <input
                        type="text"
                        value={result}
                        onChange={(e) => {
                          const newResults = [...editingTestCase.expectedResults]
                          newResults[index] = e.target.value
                          setEditingTestCase({...editingTestCase, expectedResults: newResults})
                        }}
                        className="input-field flex-1"
                      />
                      <button
                        onClick={() => {
                          const newResults = editingTestCase.expectedResults.filter((_, i) => i !== index)
                          setEditingTestCase({...editingTestCase, expectedResults: newResults})
                        }}
                        className="text-red-500 hover:text-red-700"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                  <button
                    onClick={() => setEditingTestCase({...editingTestCase, expectedResults: [...editingTestCase.expectedResults, '']})}
                    className="btn-secondary text-sm"
                  >
                    <Plus className="h-4 w-4 inline mr-1" />
                    Add Result
                  </button>
                </div>
              </div>
              
              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => {
                    setEditingTestCase(null)
                    setShowAddForm(false)
                  }}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  onClick={showAddForm ? handleSaveNew : handleSave}
                  className="btn-primary flex items-center space-x-2"
                >
                  <Save className="h-4 w-4" />
                  <span>{showAddForm ? 'Add Test Case' : 'Save Changes'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
