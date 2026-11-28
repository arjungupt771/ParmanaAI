import { useState } from 'react'
import {
  Activity,
  BookOpen,
  ChevronDown,
  ChevronUp,
  FileCheck2,
  FlaskConical,
  Info,
} from 'lucide-react'

import Badge from '../ui/Badge'
import { formatVerdictLabel, getVerdictTone } from '../../utils/verdict'
import type {
  ClaimRecord,
  NliScores,
  NumericalAssessment,
} from '../../types/verification'

interface ClaimResultCardProps {
  claim: ClaimRecord
  index: number
}

function getClaimText(claim: ClaimRecord): string {
  return (
    claim.claim_text ||
    claim.claim ||
    claim.original_sentence ||
    'Claim text unavailable'
  )
}

function ScoreBar({
  label,
  value,
  colorClass = 'bg-[#6845F5]',
}: {
  label: string
  value?: number
  colorClass?: string
}) {
  const safeValue =
    typeof value === 'number' && Number.isFinite(value)
      ? Math.min(1, Math.max(0, value))
      : null

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-[11px]">
        <span className="font-medium text-[#707085]">{label}</span>
        <strong className="font-mono font-bold text-[#171725] tabular-nums">
          {safeValue === null ? 'N/A' : safeValue.toFixed(4)}
        </strong>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-[#E9E7F1]">
        <div
          className={`h-full rounded-full transition-all duration-300 ${colorClass}`}
          style={{ width: `${(safeValue ?? 0) * 100}%` }}
        />
      </div>
    </div>
  )
}

function NumericalDetails({ assessment }: { assessment?: NumericalAssessment }) {
  if (!assessment) {
    return (
      <p className="text-xs text-[#707085]">
        No numerical assessment was returned for this claim.
      </p>
    )
  }

  const metrics = [
    ['Source assessments', assessment.source_assessment_count],
    ['Unique documents', assessment.unique_document_count],
    ['Consistent sources', assessment.consistent_source_count],
    ['Discrepant sources', assessment.discrepant_source_count],
    ['Context mismatches', assessment.context_mismatch_count],
    ['Inconclusive sources', assessment.inconclusive_source_count],
  ] as const

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-[#707085]">
          Numerical verdict
        </span>
        <Badge tone={getVerdictTone(assessment.verdict)}>
          {formatVerdictLabel(assessment.verdict)}
        </Badge>
      </div>

      {assessment.reason && (
        <p className="rounded-xl border border-[#FFE1C2] bg-[#FFF5EA] px-3.5 py-2.5 text-xs leading-relaxed text-[#171725]">
          {assessment.reason}
        </p>
      )}

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        {metrics.map(([label, value]) => (
          <div
            key={label}
            className="rounded-xl border border-[#E9E7F1] bg-[#FFFFFF] px-3 py-2"
          >
            <div className="text-[10px] font-semibold text-[#707085]">
              {label}
            </div>
            <div className="mt-0.5 text-sm font-bold text-[#171725] tabular-nums">
              {value ?? '—'}
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-2 text-[11px] text-[#707085]">
        <Info size={13} className="shrink-0 text-[#315BFA]" />
        <span>
          Numerical consistency analysis does not establish clinical truth or a
          medical contradiction.
        </span>
      </div>
    </div>
  )
}

function EvidenceAssessmentDetails({ claim }: { claim: ClaimRecord }) {
  const assessments = claim.evidence_assessments ?? []

  if (assessments.length === 0) {
    return (
      <p className="text-xs text-[#707085]">
        No detailed evidence assessments were returned.
      </p>
    )
  }

  return (
    <div className="space-y-2.5">
      {assessments.map((assessment, idx) => (
        <div
          key={`${assessment.evidence_id || 'evidence'}-${idx}`}
          className="space-y-2 rounded-xl border border-[#E9E7F1] bg-[#FFFFFF] p-3.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-bold text-[#315BFA]">
                {assessment.evidence_id || `Evidence ${idx + 1}`}
              </span>
              {assessment.is_primary_evidence && (
                <Badge tone="accent">Primary Evidence</Badge>
              )}
            </div>
            <Badge tone={getVerdictTone(assessment.nli_verdict)}>
              {formatVerdictLabel(assessment.nli_verdict)}
            </Badge>
          </div>

          <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-[#707085]">
            <span>Document: {assessment.document_id || 'Unavailable'}</span>
            <span>Chunk: {assessment.chunk_id || 'Unavailable'}</span>
            <span>
              Contradiction guard:{' '}
              {assessment.contradiction_guard_passed === undefined
                ? 'Not available'
                : assessment.contradiction_guard_passed
                  ? 'Passed'
                  : 'Not passed'}
            </span>
          </div>

          {assessment.nli_scores && (
            <div className="grid gap-3 pt-1 sm:grid-cols-3">
              <ScoreBar
                label="Entailment"
                value={assessment.nli_scores.entailment}
                colorClass="bg-[#43CFA4]"
              />
              <ScoreBar
                label="Contradiction"
                value={assessment.nli_scores.contradiction}
                colorClass="bg-[#FF625E]"
              />
              <ScoreBar
                label="Neutral"
                value={assessment.nli_scores.neutral}
                colorClass="bg-[#707085]"
              />
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

function ClaimResultCard({ claim, index }: ClaimResultCardProps) {
  const [expanded, setExpanded] = useState(false)
  const [showRaw, setShowRaw] = useState(false)

  const signals = claim.verification_signals
  const nliScores: NliScores | undefined =
    signals?.nli?.scores ?? claim.nli_scores

  const numericalAssessment = claim.numerical_assessment
  const combinedVerdict = claim.combined_verdict ?? claim.verdict
  const nliVerdict =
    claim.nli_verdict ?? signals?.nli?.verdict ?? claim.verdict

  return (
    <article className="overflow-hidden rounded-2xl border border-[#E9E7F1] bg-[#FFFFFF] shadow-[0_2px_12px_rgba(23,23,37,0.03)] transition-all hover:border-[#CFC9EA] hover:shadow-[0_8px_24px_rgba(104,69,245,0.06)]">
      <div className="p-5">
        {/* Top Row */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#F0EDFF] text-[#6845F5]">
              <FileCheck2 size={13} />
            </span>
            <span className="font-mono font-bold text-[#171725]">
              {claim.claim_id || `CLAIM-${index + 1}`}
            </span>
            {claim.extraction_type && (
              <span className="rounded-full bg-[#F7F7FC] px-2 py-0.5 text-[10px] font-semibold text-[#707085]">
                {formatVerdictLabel(claim.extraction_type)}
              </span>
            )}
          </div>

          <Badge tone={getVerdictTone(combinedVerdict)}>
            {formatVerdictLabel(combinedVerdict)}
          </Badge>
        </div>

        {/* Claim Text */}
        <p className="font-display mt-3 text-[15px] font-bold leading-snug text-[#171725]">
          {getClaimText(claim)}
        </p>

        {/* Compact Signal Summary */}
        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <div className="rounded-xl border border-[#E9E7F1] bg-[#F7F7FC] px-3.5 py-2.5">
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#707085]">
              NLI Verdict
            </div>
            <div className="mt-0.5 text-xs font-bold text-[#171725]">
              {formatVerdictLabel(nliVerdict)}
            </div>
          </div>

          <div className="rounded-xl border border-[#FFE1C2] bg-[#FFF5EA]/60 px-3.5 py-2.5">
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#C86A14]">
              Numerical Verdict
            </div>
            <div className="mt-0.5 text-xs font-bold text-[#171725]">
              {formatVerdictLabel(numericalAssessment?.verdict)}
            </div>
          </div>

          <div className="rounded-xl border border-[#D3E0FF] bg-[#EDF2FF]/60 px-3.5 py-2.5">
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#315BFA]">
              Primary Evidence
            </div>
            <div className="mt-0.5 truncate font-mono text-xs font-bold text-[#171725]">
              {claim.primary_evidence_id || 'Not assigned'}
            </div>
          </div>
        </div>

        {claim.explanation && (
          <p className="mt-3 rounded-xl border border-[#E9E7F1] bg-[#F7F7FC] px-3.5 py-2.5 text-xs leading-relaxed text-[#707085]">
            {claim.explanation}
          </p>
        )}

        {/* Expand Details Toggle */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#E9E7F1] pt-3">
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            aria-expanded={expanded}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#6845F5] hover:text-[#5535D6]"
          >
            {expanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
            {expanded
              ? 'Hide verification breakdown'
              : 'Inspect verification & traceability'}
          </button>

          <button
            type="button"
            onClick={() => setShowRaw((prev) => !prev)}
            className="text-[11px] font-semibold text-[#707085] hover:text-[#171725]"
          >
            {showRaw ? 'Hide JSON' : 'Raw JSON'}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="space-y-5 border-t border-[#E9E7F1] bg-[#F7F7FC] p-5">
          {nliScores && (
            <section className="space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold text-[#171725]">
                <Activity size={14} className="text-[#6845F5]" />
                <span>NLI Model Scores</span>
              </div>
              <div className="grid gap-4 rounded-xl border border-[#E9E7F1] bg-[#FFFFFF] p-4 sm:grid-cols-3">
                <ScoreBar
                  label="Entailment"
                  value={nliScores.entailment}
                  colorClass="bg-[#43CFA4]"
                />
                <ScoreBar
                  label="Contradiction"
                  value={nliScores.contradiction}
                  colorClass="bg-[#FF625E]"
                />
                <ScoreBar
                  label="Neutral"
                  value={nliScores.neutral}
                  colorClass="bg-[#707085]"
                />
              </div>
              <p className="text-[11px] text-[#707085]">
                Model output scores, not calibrated medical confidence.
              </p>
            </section>
          )}

          <section className="space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-bold text-[#171725]">
              <FlaskConical size={14} className="text-[#FF9B42]" />
              <span>Numerical Assessment</span>
            </div>
            <div className="rounded-xl border border-[#E9E7F1] bg-[#FFFFFF] p-4">
              <NumericalDetails assessment={numericalAssessment} />
            </div>
          </section>

          <section className="space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-bold text-[#171725]">
              <BookOpen size={14} className="text-[#315BFA]" />
              <span>Evidence & Traceability</span>
            </div>
            <div className="space-y-3 rounded-xl border border-[#E9E7F1] bg-[#FFFFFF] p-4">
              {(claim.source_type ||
                claim.supporting_source ||
                claim.citation_match ||
                claim.citation) && (
                <div className="space-y-2.5 border-b border-[#E9E7F1] pb-3.5">
                  <div className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
                    <div>
                      <span className="text-[10px] font-semibold text-[#707085]">
                        Source type
                      </span>
                      <div className="font-bold text-[#171725]">
                        {claim.source_type || 'Not available'}
                      </div>
                    </div>
                    <div>
                      <span className="text-[10px] font-semibold text-[#707085]">
                        Supporting source
                      </span>
                      <div className="font-bold text-[#171725]">
                        {claim.supporting_source || 'Not available'}
                      </div>
                    </div>
                    <div>
                      <span className="text-[10px] font-semibold text-[#707085]">
                        Citation match
                      </span>
                      <div className="font-bold text-[#171725]">
                        {claim.citation_match || 'Not available'}
                      </div>
                    </div>
                    <div>
                      <span className="text-[10px] font-semibold text-[#707085]">
                        Source count
                      </span>
                      <div className="font-bold text-[#171725] tabular-nums">
                        {claim.supporting_sources ?? '—'} /{' '}
                        {claim.total_sources ?? '—'}
                      </div>
                    </div>
                  </div>
                  {claim.citation && (
                    <blockquote className="rounded-xl border-l-4 border-[#6845F5] bg-[#F0EDFF]/60 px-3.5 py-2.5 text-xs text-[#171725]">
                      {claim.citation}
                    </blockquote>
                  )}
                </div>
              )}

              <EvidenceAssessmentDetails claim={claim} />
            </div>
          </section>
        </div>
      )}

      {showRaw && (
        <div className="border-t border-[#E9E7F1] bg-[#171725] p-4">
          <pre className="max-h-72 overflow-auto font-mono text-[11px] leading-relaxed text-[#E9E7F1]">
            {JSON.stringify(claim, null, 2)}
          </pre>
        </div>
      )}
    </article>
  )
}

export default ClaimResultCard
