import { useState, type ReactNode } from 'react'

import { AnalysisContext } from './useAnalysisContext'
import type { QueryResponse } from '../types/verification'

export function AnalysisProvider({
  children,
}: {
  children: ReactNode
}) {
  const [response, setResponse] = useState<QueryResponse | null>(null)
  const [question, setQuestion] = useState<string | null>(null)

  const setAnalysis = (
    newQuestion: string,
    newResponse: QueryResponse,
  ) => {
    setQuestion(newQuestion)
    setResponse(newResponse)
  }

  const clearAnalysis = () => {
    setQuestion(null)
    setResponse(null)
  }

  return (
    <AnalysisContext.Provider
      value={{
        response,
        question,
        setAnalysis,
        clearAnalysis,
      }}
    >
      {children}
    </AnalysisContext.Provider>
  )
}
