'use client'

import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { Upload, FileText, Download, Sparkles, X } from 'lucide-react'
import toast from 'react-hot-toast'
import { geminiService, TestCase, AIConfig } from '../services/geminiService'

interface UploadedFile {
  id: string
  file: File
  type: string
}


export default function AITestCaseGenerator() {
  const [inputText, setInputText] = useState('')
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([])
  const [generatedTestCases, setGeneratedTestCases] = useState<TestCase[]>([])
  const [isGenerating, setIsGenerating] = useState(false)

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const validTypes = ['application/pdf', 'text/plain', 'application/xml', 'text/xml', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'image/jpeg', 'image/png', 'image/gif']
    
    const newFiles = acceptedFiles
      .filter(file => validTypes.includes(file.type))
      .map(file => ({
        id: Math.random().toString(36).substr(2, 9),
        file,
        type: file.type
      }))
    
    if (newFiles.length !== acceptedFiles.length) {
      toast.error('Some files were rejected. Only PDF, TXT, XML, DOC, DOCX, and image files are allowed.')
    }
    
    setUploadedFiles(prev => [...prev, ...newFiles])
    toast.success(`${newFiles.length} file(s) uploaded successfully`)
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'text/plain': ['.txt'],
      'application/xml': ['.xml'],
      'text/xml': ['.xml'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/png': ['.png'],
      'image/gif': ['.gif']
    },
    multiple: true
  })

  const removeFile = (fileId: string) => {
    setUploadedFiles(prev => prev.filter(file => file.id !== fileId))
  }

  const generateTestCases = async () => {
    if (!inputText.trim() && uploadedFiles.length === 0) {
      toast.error('Please provide input text or upload files')
      return
    }

    setIsGenerating(true)
    
    try {
      // Get AI configuration from localStorage
      const savedAiConfig = localStorage.getItem('aiConfig')
      const aiConfig: AIConfig = savedAiConfig 
        ? JSON.parse(savedAiConfig)
        : {
            prompt: 'Generate comprehensive test cases based on the provided requirements.',
            model: 'gemini-1.5-flash',
            temperature: 0.7,
            maxTokens: 2000
          }

      // Generate test cases using Gemini API
      const testCases = await geminiService.generateTestCases(
        inputText,
        uploadedFiles.map(f => f.file),
        aiConfig
      )
      
      setGeneratedTestCases(testCases)
      toast.success('Test cases generated successfully!')
    } catch (error) {
      toast.error('Failed to generate test cases. Please check your API configuration.')
      console.error('Error generating test cases:', error)
    } finally {
      setIsGenerating(false)
    }
  }

  const exportTestCases = () => {
    if (generatedTestCases.length === 0) {
      toast.error('No test cases to export')
      return
    }

    const exportData = generatedTestCases.map(tc => ({
      'Test Scenario': tc.testScenario,
      'Module': tc.module,
      'Test Case ID': tc.testCaseId,
      'Test Parameter': tc.testParameter,
      'Precondition': tc.precondition,
      'Description': tc.description,
      'Postcondition': tc.postcondition,
      'Steps to Execute': tc.stepsToExecute.join('\n'),
      'Expected Results': tc.expectedResults.join('\n')
    }))

    const csvContent = [
      Object.keys(exportData[0]).join(','),
      ...exportData.map(row => Object.values(row).map(val => `"${val}"`).join(','))
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'test-cases.csv'
    a.click()
    window.URL.revokeObjectURL(url)
    
    toast.success('Test cases exported successfully!')
  }

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">AI Test Case Generator</h1>
        <p className="text-gray-600">Generate comprehensive test cases using AI from your requirements and documents</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input Section */}
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Input Requirements</h2>
          
          {/* Text Input */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Describe your test requirements
            </label>
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Enter detailed test requirements, user stories, or specifications..."
              className="input-field h-32 resize-none"
            />
          </div>

          {/* File Upload */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Upload Documents (PDF, TXT, XML, DOC, Images)
            </label>
            <div
              {...getRootProps()}
              className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors ${
                isDragActive
                  ? 'border-primary-500 bg-primary-50'
                  : 'border-gray-300 hover:border-primary-400'
              }`}
            >
              <input {...getInputProps()} />
              <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
              {isDragActive ? (
                <p className="text-primary-600">Drop the files here...</p>
              ) : (
                <p className="text-gray-600">
                  Drag & drop files here, or click to select files
                </p>
              )}
            </div>
          </div>

          {/* Uploaded Files */}
          {uploadedFiles.length > 0 && (
            <div className="mb-6">
              <h3 className="text-sm font-medium text-gray-700 mb-2">Uploaded Files</h3>
              <div className="space-y-2">
                {uploadedFiles.map((file) => (
                  <div key={file.id} className="flex items-center justify-between bg-gray-50 p-3 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <FileText className="h-4 w-4 text-gray-500" />
                      <span className="text-sm text-gray-700">{file.file.name}</span>
                      <span className="text-xs text-gray-500">({file.type})</span>
                    </div>
                    <button
                      onClick={() => removeFile(file.id)}
                      className="text-red-500 hover:text-red-700"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Generate Button */}
          <button
            onClick={generateTestCases}
            disabled={isGenerating || (!inputText.trim() && uploadedFiles.length === 0)}
            className="btn-primary w-full flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Sparkles className="h-5 w-5" />
            <span>{isGenerating ? 'Generating...' : 'Generate Test Cases'}</span>
          </button>
        </div>

        {/* Results Section */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-800">Generated Test Cases</h2>
            {generatedTestCases.length > 0 && (
              <button
                onClick={exportTestCases}
                className="btn-secondary flex items-center space-x-2"
              >
                <Download className="h-4 w-4" />
                <span>Export</span>
              </button>
            )}
          </div>

          {generatedTestCases.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <FileText className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p>No test cases generated yet</p>
              <p className="text-sm">Provide input and click "Generate Test Cases"</p>
            </div>
          ) : (
            <div className="space-y-4 max-h-96 overflow-y-auto">
              {generatedTestCases.map((testCase) => (
                <div key={testCase.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-semibold text-gray-800">{testCase.testCaseId}</h3>
                    <span className="text-xs bg-primary-100 text-primary-700 px-2 py-1 rounded">
                      {testCase.module}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mb-2">{testCase.description}</p>
                  <div className="text-xs text-gray-500">
                    <p><strong>Scenario:</strong> {testCase.testScenario}</p>
                    <p><strong>Parameter:</strong> {testCase.testParameter}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
