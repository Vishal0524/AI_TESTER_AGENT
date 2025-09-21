import { GoogleGenerativeAI } from '@google/generative-ai'

interface TestCase {
  id: string
  testScenario: string
  module: string
  testCaseId: string
  testParameter: string
  precondition: string
  description: string
  postcondition: string
  stepsToExecute: string[]
  expectedResults: string[]
}

interface AIConfig {
  prompt: string
  model: string
  temperature: number
  maxTokens: number
}

class GeminiService {
  private genAI: GoogleGenerativeAI | null = null
  private apiKey: string | null = null

  constructor() {
    this.apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY || null
    if (this.apiKey) {
      this.genAI = new GoogleGenerativeAI(this.apiKey)
    }
  }

  setApiKey(apiKey: string) {
    this.apiKey = apiKey
    this.genAI = new GoogleGenerativeAI(apiKey)
  }

  async generateTestCases(
    inputText: string,
    uploadedFiles: File[],
    aiConfig: AIConfig
  ): Promise<TestCase[]> {
    if (!this.genAI) {
      throw new Error('Gemini API key not configured')
    }

    try {
      // Map model names to actual Gemini model identifiers
      const modelMap: { [key: string]: string } = {
        'gemini-pro': 'gemini-pro',
        'gemini-pro-vision': 'gemini-pro-vision',
        'gemini-2.0-flash-exp': 'gemini-2.0-flash-exp',
        'gemini-1.5-pro': 'gemini-1.5-pro',
        'gemini-1.5-flash': 'gemini-1.5-flash',
        'gemini-1.0-pro': 'gemini-1.0-pro'
      }

      const actualModel = modelMap[aiConfig.model] || 'gemini-1.5-flash'
      
      const model = this.genAI.getGenerativeModel({ 
        model: actualModel,
        generationConfig: {
          temperature: aiConfig.temperature,
          maxOutputTokens: aiConfig.maxTokens,
        }
      })

      // Process uploaded files
      let fileContent = ''
      if (uploadedFiles.length > 0) {
        fileContent = await this.processFiles(uploadedFiles)
      }

      // Construct the full prompt
      const fullPrompt = `${aiConfig.prompt}

Requirements/Input:
${inputText}

${fileContent ? `\nDocument Content:\n${fileContent}` : ''}

Please generate comprehensive test cases based on the above requirements. Format the response as a JSON array where each test case has the following structure:
{
  "testScenario": "string",
  "module": "string", 
  "testCaseId": "string",
  "testParameter": "string",
  "precondition": "string",
  "description": "string",
  "postcondition": "string",
  "stepsToExecute": ["step1", "step2", "step3"],
  "expectedResults": ["result1", "result2", "result3"]
}

Generate at least 3-5 test cases covering different scenarios.`

      const result = await model.generateContent(fullPrompt)
      const response = await result.response
      const text = response.text()

      // Parse the JSON response
      try {
        const jsonMatch = text.match(/\[[\s\S]*\]/)
        if (jsonMatch) {
          const testCasesData = JSON.parse(jsonMatch[0])
          return testCasesData.map((tc: any, index: number) => ({
            id: (index + 1).toString(),
            testScenario: tc.testScenario || '',
            module: tc.module || '',
            testCaseId: tc.testCaseId || `TC_${index + 1}`,
            testParameter: tc.testParameter || '',
            precondition: tc.precondition || '',
            description: tc.description || '',
            postcondition: tc.postcondition || '',
            stepsToExecute: Array.isArray(tc.stepsToExecute) ? tc.stepsToExecute : [],
            expectedResults: Array.isArray(tc.expectedResults) ? tc.expectedResults : []
          }))
        }
      } catch (parseError) {
        console.error('Failed to parse JSON response:', parseError)
      }

      // Fallback: try to extract test cases from text format
      return this.parseTextResponse(text)
    } catch (error) {
      console.error('Error generating test cases:', error)
      throw new Error('Failed to generate test cases with Gemini API')
    }
  }

  async enhanceTestCase(
    testCase: TestCase,
    aiConfig: AIConfig
  ): Promise<TestCase> {
    if (!this.genAI) {
      throw new Error('Gemini API key not configured')
    }

    try {
      // Map model names to actual Gemini model identifiers
      const modelMap: { [key: string]: string } = {
        'gemini-pro': 'gemini-pro',
        'gemini-pro-vision': 'gemini-pro-vision',
        'gemini-2.0-flash-exp': 'gemini-2.0-flash-exp',
        'gemini-1.5-pro': 'gemini-1.5-pro',
        'gemini-1.5-flash': 'gemini-1.5-flash',
        'gemini-1.0-pro': 'gemini-1.0-pro'
      }

      const actualModel = modelMap[aiConfig.model] || 'gemini-1.5-flash'
      
      const model = this.genAI.getGenerativeModel({ 
        model: actualModel,
        generationConfig: {
          temperature: aiConfig.temperature,
          maxOutputTokens: aiConfig.maxTokens,
        }
      })

      const prompt = `${aiConfig.prompt}

Current Test Case:
- Test Scenario: ${testCase.testScenario}
- Module: ${testCase.module}
- Test Case ID: ${testCase.testCaseId}
- Description: ${testCase.description}
- Steps: ${testCase.stepsToExecute.join(', ')}
- Expected Results: ${testCase.expectedResults.join(', ')}

Please enhance this test case by:
1. Adding more detailed steps
2. Including edge cases and boundary conditions
3. Adding security considerations
4. Improving expected results with more specific details

Return the enhanced test case in the same JSON format.`

      const result = await model.generateContent(prompt)
      const response = await result.response
      const text = response.text()

      try {
        const jsonMatch = text.match(/\{[\s\S]*\}/)
        if (jsonMatch) {
          const enhancedData = JSON.parse(jsonMatch[0])
          return {
            ...testCase,
            stepsToExecute: Array.isArray(enhancedData.stepsToExecute) ? enhancedData.stepsToExecute : testCase.stepsToExecute,
            expectedResults: Array.isArray(enhancedData.expectedResults) ? enhancedData.expectedResults : testCase.expectedResults,
            description: enhancedData.description || testCase.description
          }
        }
      } catch (parseError) {
        console.error('Failed to parse enhanced test case:', parseError)
      }

      return testCase
    } catch (error) {
      console.error('Error enhancing test case:', error)
      throw new Error('Failed to enhance test case with Gemini API')
    }
  }

  private async processFiles(files: File[]): Promise<string> {
    const processedFiles: string[] = []

    for (const file of files) {
      try {
        if (file.type.startsWith('text/')) {
          const text = await file.text()
          processedFiles.push(`File: ${file.name}\nContent: ${text}`)
        } else if (file.type === 'application/pdf') {
          // For PDF files, we would need a PDF parser library
          // For now, we'll just include the filename
          processedFiles.push(`File: ${file.name} (PDF - content extraction not implemented)`)
        } else if (file.type.startsWith('image/')) {
          // For images, we would need to convert to base64 and use vision model
          processedFiles.push(`File: ${file.name} (Image - content extraction not implemented)`)
        } else {
          processedFiles.push(`File: ${file.name} (Unsupported file type)`)
        }
      } catch (error) {
        console.error(`Error processing file ${file.name}:`, error)
        processedFiles.push(`File: ${file.name} (Error processing file)`)
      }
    }

    return processedFiles.join('\n\n')
  }

  private parseTextResponse(text: string): TestCase[] {
    // Fallback parser for when JSON parsing fails
    const testCases: TestCase[] = []
    const lines = text.split('\n')
    let currentTestCase: Partial<TestCase> = {}
    let stepIndex = 0
    let resultIndex = 0

    for (const line of lines) {
      const trimmedLine = line.trim()
      
      if (trimmedLine.includes('Test Scenario:') || trimmedLine.includes('Scenario:')) {
        if (Object.keys(currentTestCase).length > 0) {
          testCases.push(this.createTestCaseFromPartial(currentTestCase, testCases.length + 1))
        }
        currentTestCase = { testScenario: trimmedLine.split(':')[1]?.trim() || '' }
        stepIndex = 0
        resultIndex = 0
      } else if (trimmedLine.includes('Module:')) {
        currentTestCase.module = trimmedLine.split(':')[1]?.trim() || ''
      } else if (trimmedLine.includes('Test Case ID:') || trimmedLine.includes('ID:')) {
        currentTestCase.testCaseId = trimmedLine.split(':')[1]?.trim() || ''
      } else if (trimmedLine.includes('Description:')) {
        currentTestCase.description = trimmedLine.split(':')[1]?.trim() || ''
      } else if (trimmedLine.includes('Precondition:')) {
        currentTestCase.precondition = trimmedLine.split(':')[1]?.trim() || ''
      } else if (trimmedLine.includes('Postcondition:')) {
        currentTestCase.postcondition = trimmedLine.split(':')[1]?.trim() || ''
      } else if (trimmedLine.includes('Step') && trimmedLine.includes(':')) {
        if (!currentTestCase.stepsToExecute) currentTestCase.stepsToExecute = []
        currentTestCase.stepsToExecute[stepIndex] = trimmedLine.split(':')[1]?.trim() || ''
        stepIndex++
      } else if (trimmedLine.includes('Expected') && trimmedLine.includes(':')) {
        if (!currentTestCase.expectedResults) currentTestCase.expectedResults = []
        currentTestCase.expectedResults[resultIndex] = trimmedLine.split(':')[1]?.trim() || ''
        resultIndex++
      }
    }

    if (Object.keys(currentTestCase).length > 0) {
      testCases.push(this.createTestCaseFromPartial(currentTestCase, testCases.length + 1))
    }

    return testCases.length > 0 ? testCases : this.createDefaultTestCases()
  }

  private createTestCaseFromPartial(partial: Partial<TestCase>, index: number): TestCase {
    return {
      id: index.toString(),
      testScenario: partial.testScenario || 'Generated Test Scenario',
      module: partial.module || 'General',
      testCaseId: partial.testCaseId || `TC_GEN_${index}`,
      testParameter: partial.testParameter || 'Default parameters',
      precondition: partial.precondition || 'System is ready',
      description: partial.description || 'Generated test case description',
      postcondition: partial.postcondition || 'Test completed',
      stepsToExecute: partial.stepsToExecute || ['Execute test steps'],
      expectedResults: partial.expectedResults || ['Expected results achieved']
    }
  }

  private createDefaultTestCases(): TestCase[] {
    return [
      {
        id: '1',
        testScenario: 'Default Test Scenario',
        module: 'General',
        testCaseId: 'TC_DEFAULT_001',
        testParameter: 'Default parameters',
        precondition: 'System is ready',
        description: 'Default test case generated due to parsing issues',
        postcondition: 'Test completed successfully',
        stepsToExecute: [
          'Navigate to the application',
          'Perform the required action',
          'Verify the results'
        ],
        expectedResults: [
          'Application loads successfully',
          'Action is performed correctly',
          'Results are as expected'
        ]
      }
    ]
  }
}

export const geminiService = new GeminiService()
export type { TestCase, AIConfig }
