import { useMemo, useState } from 'react'
import {
  AlertTriangle,
  BookOpen,
  FileText,
  Info,
  ShieldCheck,
} from 'lucide-react'
import { Link } from 'react-router-dom'

import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'
import EmptyState from '../components/ui/EmptyState'
import MetricCard from '../components/ui/MetricCard'
import PageHeader from '../components/ui/PageHeader'
import SearchInput from '../components/ui/SearchInput'
import { useAnalysisContext } from '../context/useAnalysisContext'
import { formatVerdictLabel, getVerdictTone } from '../utils/verdict'
import type {
  ClaimRecord,
  EvidenceAssessment,
  EvidenceRecord,
} from '../types/verification'

function getClaimText(claim: ClaimRecord): string {
  return (
    claim.claim_text ||
    claim.claim ||
    claim.original_sentence ||
    'Claim text unavailable'
  )
}

function getClaimEvidenceMatches(
  evidence: EvidenceRecord,
  claims: ClaimRecord[],
) {
  const matches: Array<{
    claim: ClaimRecord
    claimIndex: number
    assessment: EvidenceAssessment
  }> = []

  claims.forEach((claim, claimIndex) => {
    claim.evidence_assessments?.forEach((assessment) => {
      if (assessment.evidence_id === evidence.evidence_id) {
        matches.push({ claim, claimIndex, assessment })
      }
    })
  })

  return matches
}

function EvidenceCard({
  evidence,
  claims,
  index,
}: {
  evidence: EvidenceRecord
  claims: ClaimRecord[]
  index: number
}) {
  const matches = getClaimEvidenceMatches(evidence, claims)
  const isUnverifiedExternal =
    evidence.origin === 'external_context' ||
    evidence.source_type === 'external_context_unverified'

  return (
    <article className="space-y-4 rounded-2xl border border-[#E9E7F1] bg-[#FFFFFF] p-5 shadow-[0_2px_12px_rgba(23,23,37,0.03)] transition-all hover:border-[#CEDBFF]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EDF2FF] text-[#315BFA]">
            <FileText size={18} />
          </div>
          <div>
            <div className="font-mono text-xs font-bold text-[#171725]">
              {evidence.evidence_id || `EVIDENCE-${index + 1}`}
            </div>
            <div className="text-xs font-medium text-[#707085]">
              {evidence.source_type
                ? formatVerdictLabel(evidence.source_type)
                : 'Source type unavailable'}
              {evidence.topic ? ` · ${evidence.topic}` : ''}
            </div>
          </div>
        </div>

        <Badge tone={isUnverifiedExternal ? 'warning' : 'info'}>
          {isUnverifiedExternal ? 'Unverified External' : 'Knowledge Base'}
        </Badge>
      </div>

      <blockquote className="rounded-xl border-l-4 border-[#315BFA] bg-[#F7F7FC] p-4 text-xs leading-relaxed text-[#171725]">
        {evidence.text || 'Evidence text unavailable.'}
      </blockquote>

      <div className="grid grid-cols-2 gap-2.5 text-xs sm:grid-cols-3 lg:grid-cols-6">
        <div className="rounded-xl border border-[#E9E7F1] bg-[#F7F7FC] px-3 py-2">
          <div className="text-[10px] font-semibold text-[#707085]">
            Document ID
          </div>
          <div className="truncate font-mono text-[11px] font-bold text-[#171725]">
            {evidence.document_id || 'Unavailable'}
          </div>
        </div>
        <div className="rounded-xl border border-[#E9E7F1] bg-[#F7F7FC] px-3 py-2">
          <div className="text-[10px] font-semibold text-[#707085]">
            Chunk ID
          </div>
          <div className="truncate font-mono text-[11px] font-bold text-[#171725]">
            {evidence.chunk_id || 'Unavailable'}
          </div>
        </div>
        <div className="rounded-xl border border-[#E9E7F1] bg-[#F7F7FC] px-3 py-2">
          <div className="text-[10px] font-semibold text-[#707085]">
            Match Type
          </div>
          <div className="truncate text-[11px] font-bold text-[#171725]">
            {evidence.match_type || 'Unknown'}
          </div>
        </div>
        <div className="rounded-xl border border-[#E9E7F1] bg-[#F7F7FC] px-3 py-2">
          <div className="text-[10px] font-semibold text-[#707085]">Origin</div>
          <div className="truncate text-[11px] font-bold text-[#171725]">
            {evidence.origin || 'Unknown'}
          </div>
        </div>
        <div className="rounded-xl border border-[#D3E0FF] bg-[#EDF2FF]/60 px-3 py-2">
          <div className="text-[10px] font-semibold text-[#315BFA]">
            Retrieval Score
          </div>
          <div className="font-mono text-[11px] font-bold text-[#171725] tabular-nums">
            {typeof evidence.retrieval_score === 'number'
              ? evidence.retrieval_score.toFixed(4)
              : typeof evidence.score === 'number'
                ? evidence.score.toFixed(4)
                : 'N/A'}
          </div>
        </div>
        <div className="rounded-xl border border-[#DFD8FF] bg-[#F0EDFF]/60 px-3 py-2">
          <div className="text-[10px] font-semibold text-[#6845F5]">
            Rerank Score
          </div>
          <div className="font-mono text-[11px] font-bold text-[#171725] tabular-nums">
            {typeof evidence.rerank_score === 'number'
              ? evidence.rerank_score.toFixed(4)
              : 'N/A'}
          </div>
        </div>
      </div>

      {/* Linked Claim Assessments */}
      <div className="space-y-2.5 border-t border-[#E9E7F1] pt-3.5">
        <div className="text-[11px] font-bold uppercase tracking-wider text-[#707085]">
          Claim-Level Assessments ({matches.length})
        </div>

        {matches.length > 0 ? (
          <div className="space-y-2">
            {matches.map(({ claim, claimIndex, assessment }, idx) => (
              <div
                key={`${claim.claim_id || claimIndex}-${idx}`}
                className="rounded-xl border border-[#E9E7F1] bg-[#F7F7FC] p-3 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] font-bold text-[#6845F5]">
                      {claim.claim_id || `CLAIM-${claimIndex + 1}`}
                    </span>
                    {assessment.is_primary_evidence && (
                      <Badge tone="accent">Primary</Badge>
                    )}
                  </div>
                  <Badge tone={getVerdictTone(assessment.nli_verdict)}>
                    {formatVerdictLabel(assessment.nli_verdict)}
                  </Badge>
                </div>

                <p className="mt-1.5 font-semibold text-[#171725]">
                  {getClaimText(claim)}
                </p>

                {assessment.nli_scores && (
                  <div className="mt-2 flex flex-wrap gap-4 font-mono text-[11px] text-[#707085] tabular-nums">
                    <span>
                      Entailment:{' '}
                      <strong className="text-[#118C67]">
                        {assessment.nli_scores.entailment.toFixed(3)}
                      </strong>
                    </span>
                    <span>
                      Contradiction:{' '}
                      <strong className="text-[#D93B37]">
                        {assessment.nli_scores.contradiction.toFixed(3)}
                      </strong>
                    </span>
                    <span>
                      Neutral: {assessment.nli_scores.neutral.toFixed(3)}
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-[#707085]">
            This passage was retrieved for context but was not mapped as a
            claim-level assessment.
          </p>
        )}
      </div>

      <div className="flex items-center gap-2 border-t border-[#E9E7F1] pt-3 text-[11px] text-[#707085]">
        <ShieldCheck size={14} className="shrink-0 text-[#315BFA]" />
        <span>
          Retrieved evidence is assessed per claim and is not automatically
          supporting.
        </span>
      </div>

      <details className="rounded-xl border border-[#E9E7F1] bg-[#F7F7FC] px-3.5 py-2.5 text-xs">
        <summary className="cursor-pointer text-[11px] font-bold text-[#707085] hover:text-[#171725]">
          Inspect raw provenance metadata
        </summary>
        <pre className="mt-2 max-h-56 overflow-auto rounded-lg bg-[#171725] p-3 font-mono text-[11px] text-[#E9E7F1]">
          {JSON.stringify(evidence.provenance ?? {}, null, 2)}
        </pre>
      </details>
    </article>
  )
}

function Evidence() {
  const { response, question } = useAnalysisContext()
  const [searchTerm, setSearchTerm] = useState('')

  const evidenceRecords = useMemo(
    () => response?.evidence ?? [],
    [response?.evidence],
  )
  const claims = useMemo(() => response?.claims ?? [], [response?.claims])

  const filteredEvidence = useMemo(() => {
    const q = searchTerm.trim().toLowerCase()
    if (!q) return evidenceRecords
    return evidenceRecords.filter(
      (ev) =>
        ev.text.toLowerCase().includes(q) ||
        (ev.evidence_id ?? '').toLowerCase().includes(q) ||
        (ev.document_id ?? '').toLowerCase().includes(q) ||
        (ev.source_type ?? '').toLowerCase().includes(q),
    )
  }, [evidenceRecords, searchTerm])

  const evidenceSummary = useMemo(() => {
    return {
      total: evidenceRecords.length,
      mapped: evidenceRecords.filter((evidence) =>
        claims.some((claim) =>
          claim.evidence_assessments?.some(
            (assessment) => assessment.evidence_id === evidence.evidence_id,
          ),
        ),
      ).length,
      unmapped: evidenceRecords.filter(
        (evidence) =>
          !claims.some((claim) =>
            claim.evidence_assessments?.some(
              (assessment) => assessment.evidence_id === evidence.evidence_id,
            ),
          ),
      ).length,
    }
  }, [evidenceRecords, claims])

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="INTELLIGENCE / RETRIEVAL"
        title="Evidence Explorer"
        description="Explore retrieved scientific literature, publication provenance, retrieval scores, and claim-level NLI mappings."
      />

      {!response ? (
        <EmptyState
          icon={BookOpen}
          title="No evidence trace available"
          description="Submit a research question in the Overview workspace first to inspect retrieved passages and provenance."
          action={
            <Link to="/">
              <Button variant="primary" size="md">
                Go to Overview
              </Button>
            </Link>
          }
        />
      ) : (
        <>
          <div className="rounded-2xl border border-[#CEDBFF] bg-[#EDF2FF]/60 px-5 py-4">
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#315BFA]">
              Analyzed Query
            </div>
            <p className="font-display mt-1 text-base font-bold text-[#171725]">
              {question || 'Previous research query'}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <MetricCard
              label="Retrieved Passages"
              value={String(evidenceSummary.total)}
              description="Passages returned in provenance trace"
              icon={BookOpen}
              tone="cobalt"
            />
            <MetricCard
              label="Mapped to Claims"
              value={String(evidenceSummary.mapped)}
              description="Passages linked to at least one claim"
              icon={ShieldCheck}
              tone="mint"
            />
            <MetricCard
              label="Unmapped Context"
              value={String(evidenceSummary.unmapped)}
              description="Retrieved passages without claim mapping"
              icon={Info}
              tone="violet"
            />
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="font-display text-lg font-extrabold text-[#171725]">
              Retrieved Passages ({filteredEvidence.length})
            </h2>
            <SearchInput
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="Search passages, document IDs, or sources..."
              ariaLabel="Search evidence"
              className="w-full sm:w-80"
            />
          </div>

          {filteredEvidence.length > 0 ? (
            <div className="space-y-4">
              {filteredEvidence.map((evidence, index) => (
                <EvidenceCard
                  key={evidence.evidence_id || index}
                  evidence={evidence}
                  claims={claims}
                  index={index}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={AlertTriangle}
              title={
                evidenceRecords.length === 0
                  ? 'No retrieved evidence in response'
                  : 'No evidence matches your search'
              }
              description={
                evidenceRecords.length === 0
                  ? 'The backend completed the query without returning retrieved evidence passages.'
                  : 'Try clearing or broadening your search query.'
              }
            />
          )}
        </>
      )}
    </div>
  )
}

export default Evidence
