import { createContext, useContext } from 'react'

import type { QueryResponse } from '../types/verification'

export interface AnalysisContextValue {
  response: QueryResponse | null
  question: string | null
  setAnalysis: (question: string, response: QueryResponse) => void
  clearAnalysis: () => void
}

export const AnalysisContext = createContext<AnalysisContextValue | undefined>(
  undefined,
)

export function useAnalysisContext() {
  const context = useContext(AnalysisContext)

  if (!context) {
    throw new Error(
      'useAnalysisContext must be used inside AnalysisProvider.',
    )
  }

  return context
}
