export type BadgeTone =
  | 'success'
  | 'error'
  | 'warning'
  | 'accent'
  | 'info'
  | 'neutral'

export function getVerdictTone(value?: string): BadgeTone {
  const verdict = value?.toUpperCase() ?? ''
  if (
    verdict === 'SUPPORTED' ||
    verdict === 'NUMERICALLY_CONSISTENT' ||
    verdict === 'HEALTHY' ||
    verdict === 'SUCCESS'
  ) {
    return 'success'
  }
  if (
    verdict === 'CONTRADICTED' ||
    verdict === 'NUMERICAL_DISCREPANCY' ||
    verdict === 'REFUSAL' ||
    verdict === 'EMERGENCY'
  ) {
    return 'error'
  }
  if (
    verdict.includes('INSUFFICIENT') ||
    verdict.includes('INCONCLUSIVE') ||
    verdict.includes('CONTEXT_MISMATCH') ||
    verdict.includes('CONFLICTING') ||
    verdict.includes('NO_NUMERICAL') ||
    verdict === 'PARTIALLY_SUPPORTED' ||
    verdict === 'DEGRADED'
  ) {
    return 'warning'
  }
  if (verdict === 'FACTUAL' || verdict === 'INFERENTIAL') {
    return 'info'
  }
  return 'neutral'
}

export function formatVerdictLabel(value?: string): string {
  if (!value) return 'Not available'
  return value
    .replaceAll('_', ' ')
    .toLowerCase()
    .replace(/\b\w/g, (character) => character.toUpperCase())
}
