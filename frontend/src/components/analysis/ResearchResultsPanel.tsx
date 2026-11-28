import { useMemo, useState } from 'react'
import {
  Activity,
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  FileCheck2,
  FlaskConical,
  Info,
  RotateCcw,
  ShieldAlert,
  XCircle,
} from 'lucide-react'
import { Link } from 'react-router-dom'

import Badge from '../ui/Badge'
import Button from '../ui/Button'
import { Card, CardContent, CardHeader } from '../ui/Card'
import MetricCard from '../ui/MetricCard'
import Tabs from '../ui/Tabs'
import ClaimResultCard from '../claims/ClaimResultCard'
import { formatVerdictLabel, getVerdictTone } from '../../utils/verdict'
import type { QueryResponse } from '../../types/verification'

interface ResearchResultsPanelProps {
  question: string
  response: QueryResponse
  onReset: () => void
}

export function ResearchResultsPanel({
  question,
  response,
  onReset,
}: ResearchResultsPanelProps) {
  const [claimTab, setClaimTab] = useState('ALL')

  const claims = useMemo(() => response.claims ?? [], [response.claims])
  const evidence = useMemo(() => response.evidence ?? [], [response.evidence])

  const supportedClaims = useMemo(
    () =>
      claims.filter((c) => {
        const v = (c.combined_verdict ?? c.verdict ?? '').toUpperCase()
        return v === 'SUPPORTED' || v === 'NUMERICALLY_CONSISTENT'
      }),
    [claims],
  )

  const contradictedClaims = useMemo(
    () =>
      claims.filter((c) => {
        const v = (c.combined_verdict ?? c.verdict ?? '').toUpperCase()
        return v === 'CONTRADICTED' || v === 'NUMERICAL_DISCREPANCY'
      }),
    [claims],
  )

  const filteredClaims = useMemo(() => {
    if (claimTab === 'ALL') return claims
    if (claimTab === 'SUPPORTED') return supportedClaims
    if (claimTab === 'CONTRADICTED') return contradictedClaims
    return claims.filter(
      (c) =>
        !supportedClaims.includes(c) && !contradictedClaims.includes(c),
    )
  }, [claimTab, claims, supportedClaims, contradictedClaims])

  const numericalClaims = useMemo(
    () => claims.filter((c) => c.numerical_assessment !== undefined),
    [claims],
  )

  const categorizedEvidence = useMemo(() => {
    const supportingIds = new Set<string>()
    const contradictingIds = new Set<string>()

    claims.forEach((claim) => {
      claim.evidence_assessments?.forEach((a) => {
        if (!a.evidence_id) return
        const v = (a.nli_verdict ?? '').toUpperCase()
        if (v === 'SUPPORTED' || v === 'ENTAILMENT') {
          supportingIds.add(a.evidence_id)
        } else if (v === 'CONTRADICTED' || v === 'CONTRADICTION') {
          contradictingIds.add(a.evidence_id)
        }
      })
    })

    return {
      supporting: evidence.filter((e) => supportingIds.has(e.evidence_id)),
      contradicting: evidence.filter((e) => contradictingIds.has(e.evidence_id)),
    }
  }, [claims, evidence])

  const hasExternalContext = evidence.some(
    (e) =>
      e.origin === 'external_context' ||
      e.source_type === 'external_context_unverified',
  )

  return (
    <section className="space-y-8 border-t border-[#E9E7F1] pt-8">
      {/* 1. Research Overview Banner */}
      <div className="flex flex-col gap-4 rounded-2xl border border-[#DFD8FF] bg-gradient-to-r from-[#F0EDFF] via-[#F7F7FC] to-[#EDF2FF] p-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[#6845F5] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
              Investigation Report
            </span>
            {response.mode && (
              <Badge tone={getVerdictTone(response.mode)}>
                {formatVerdictLabel(response.mode)}
              </Badge>
            )}
            {response.is_emergency && (
              <Badge tone="error">Emergency Triage</Badge>
            )}
            {response.is_refusal && (
              <Badge tone="warning">Controlled Abstention</Badge>
            )}
          </div>
          <h2 className="font-display text-xl font-extrabold text-[#171725] sm:text-2xl">
            {question}
          </h2>
        </div>

        <Button variant="secondary" size="sm" onClick={onReset} className="shrink-0">
          <RotateCcw size={14} />
          New investigation
        </Button>
      </div>

      {/* Emergency / Refusal Notice */}
      {(response.is_emergency || response.is_refusal) && (
        <div className="flex items-start gap-3 rounded-2xl border border-[#FFE1C2] bg-[#FFF5EA] p-4">
          <ShieldAlert size={18} className="mt-0.5 shrink-0 text-[#FF9B42]" />
          <div className="text-xs">
            <div className="font-bold text-[#171725]">
              {response.is_emergency
                ? 'Emergency Safety Guard Triggered'
                : 'Controlled Abstention Applied'}
            </div>
            <p className="mt-0.5 text-[#707085]">
              {response.refusal_reason ||
                'The verification pipeline abstained from generating unverified clinical claims.'}
            </p>
          </div>
        </div>
      )}

      {/* Overall Verification Assessment KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          label="Claims Extracted"
          value={String(claims.length)}
          description={`${supportedClaims.length} supported · ${contradictedClaims.length} contradicted`}
          icon={FileCheck2}
          tone="violet"
        />
        <MetricCard
          label="Hallucination Score"
          value={response.hallucination_score.toFixed(3)}
          description="Backend verification heuristic (lower is better)"
          icon={Activity}
          tone={
            response.hallucination_score === 0
              ? 'mint'
              : response.hallucination_score > 0.3
                ? 'coral'
                : 'orange'
          }
        />
        <MetricCard
          label="Relevance Score"
          value={response.relevance_score.toFixed(3)}
          description="Retrieval-to-query relevance metric"
          icon={BookOpen}
          tone="cobalt"
        />
        <MetricCard
          label="Numerical Checks"
          value={String(numericalClaims.length)}
          description="Claims with numerical consistency data"
          icon={FlaskConical}
          tone="orange"
        />
      </div>

      {/* 2. Executive Summary */}
      <div className="rounded-2xl border border-[#E9E7F1] bg-[#FFFFFF] p-6 shadow-[0_4px_20px_rgba(23,23,37,0.03)]">
        <div className="mb-3 flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#6845F5]" />
          <h3 className="font-display text-base font-extrabold text-[#171725]">
            Executive Summary
          </h3>
        </div>
        <div className="whitespace-pre-line text-[15px] leading-relaxed text-[#171725]">
          {response.answer}
        </div>
      </div>

      {/* 3. Identified Medical Claims */}
      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#6845F5]">
              Claim Decomposition
            </div>
            <h3 className="font-display text-xl font-extrabold text-[#171725]">
              Identified Medical Claims
            </h3>
          </div>

          {claims.length > 0 && (
            <Tabs
              activeId={claimTab}
              onChange={setClaimTab}
              items={[
                { id: 'ALL', label: 'All', count: claims.length },
                { id: 'SUPPORTED', label: 'Supported', count: supportedClaims.length },
                {
                  id: 'CONTRADICTED',
                  label: 'Contradicted',
                  count: contradictedClaims.length,
                },
                {
                  id: 'OTHER',
                  label: 'Other',
                  count:
                    claims.length -
                    supportedClaims.length -
                    contradictedClaims.length,
                },
              ]}
            />
          )}
        </div>

        {filteredClaims.length > 0 ? (
          <div className="space-y-3.5">
            {filteredClaims.map((claim, index) => (
              <ClaimResultCard
                key={claim.claim_id || index}
                claim={claim}
                index={index}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-[#E9E7F1] bg-[#F7F7FC] p-8 text-center text-xs text-[#707085]">
            {claims.length === 0
              ? 'No claims were returned for this query.'
              : 'No claims match the selected verdict filter.'}
          </div>
        )}
      </section>

      {/* 4 & 5. Supporting & Contradicting Evidence */}
      {evidence.length > 0 && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <Card>
            <CardHeader
              title="Supporting Evidence"
              description="Passages mapped as supporting claims via NLI"
              accentColor="mint"
              action={
                <Badge tone="success">
                  <CheckCircle2 size={12} />
                  {categorizedEvidence.supporting.length}
                </Badge>
              }
            />
            <CardContent className="space-y-3">
              {categorizedEvidence.supporting.length > 0 ? (
                categorizedEvidence.supporting.map((ev) => (
                  <div
                    key={ev.evidence_id}
                    className="rounded-xl border border-[#C2F0DF] bg-[#E9FAF4]/60 p-3.5 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-mono font-bold text-[#118C67]">
                        {ev.evidence_id}
                      </span>
                      <span className="font-semibold text-[#707085]">
                        {ev.source_type || 'guideline'}
                      </span>
                    </div>
                    <p className="mt-1.5 leading-relaxed text-[#171725]">
                      {ev.text}
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-xs text-[#707085]">
                  No passages were explicitly mapped as supporting in{' '}
                  <code>evidence_assessments</code>. See source references below.
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader
              title="Contradicting Evidence"
              description="Passages flagging discrepancies or contradictions"
              accentColor="coral"
              action={
                <Badge
                  tone={
                    categorizedEvidence.contradicting.length > 0
                      ? 'error'
                      : 'neutral'
                  }
                >
                  <XCircle size={12} />
                  {categorizedEvidence.contradicting.length}
                </Badge>
              }
            />
            <CardContent className="space-y-3">
              {categorizedEvidence.contradicting.length > 0 ? (
                categorizedEvidence.contradicting.map((ev) => (
                  <div
                    key={ev.evidence_id}
                    className="rounded-xl border border-[#FFD3D0] bg-[#FFF0EF] p-3.5 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-mono font-bold text-[#D93B37]">
                        {ev.evidence_id}
                      </span>
                      <span className="font-semibold text-[#707085]">
                        {ev.source_type || 'unknown'}
                      </span>
                    </div>
                    <p className="mt-1.5 leading-relaxed text-[#171725]">
                      {ev.text}
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-xs text-[#707085]">
                  No contradicting passages were detected across retrieved
                  sources.
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* 6. Numerical Consistency Analysis */}
      {numericalClaims.length > 0 && (
        <Card>
          <CardHeader
            title="Numerical Consistency Analysis"
            description="Claim-level unit normalization and numerical range checks"
            accentColor="orange"
            action={
              <Link
                to="/numerical"
                className="text-xs font-bold text-[#6845F5] hover:underline"
              >
                Open Numerical Workspace →
              </Link>
            }
          />
          <CardContent className="space-y-2.5">
            {numericalClaims.map((claim, idx) => (
              <div
                key={claim.claim_id || idx}
                className="flex flex-col justify-between gap-2 rounded-xl border border-[#E9E7F1] bg-[#F7F7FC] px-4 py-3 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#171725]">
                    {claim.claim_text || claim.claim}
                  </div>
                  {claim.numerical_assessment?.reason && (
                    <div className="mt-0.5 text-[11px] text-[#707085]">
                      {claim.numerical_assessment.reason}
                    </div>
                  )}
                </div>
                <Badge
                  tone={getVerdictTone(claim.numerical_assessment?.verdict)}
                  className="shrink-0"
                >
                  {formatVerdictLabel(claim.numerical_assessment?.verdict)}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* 7 & 8. Evidence Quality Assessment & Citations */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card tint="subtle">
          <CardHeader
            title="Evidence Quality & Limitations"
            description="Verification boundaries and clinical scope"
            accentColor="violet"
          />
          <CardContent className="space-y-3 text-xs text-[#707085]">
            <div className="flex items-start gap-2.5">
              <Info size={15} className="mt-0.5 shrink-0 text-[#315BFA]" />
              <span>
                Hallucination and NLI scores are automated verification signals,
                not calibrated clinical probabilities.
              </span>
            </div>
            {hasExternalContext && (
              <div className="flex items-start gap-2.5 text-[#C86A14]">
                <AlertTriangle size={15} className="mt-0.5 shrink-0 text-[#FF9B42]" />
                <span>
                  This analysis includes user-provided external context marked as
                  unverified by the backend.
                </span>
              </div>
            )}
            <div className="flex items-start gap-2.5">
              <Info size={15} className="mt-0.5 shrink-0 text-[#6845F5]" />
              <span>
                ParmanaAI is a research intelligence platform and does not
                provide medical diagnosis or treatment advice.
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader
            title="Citations & Source References"
            description={`${evidence.length} retrieved passage(s) in provenance trace`}
            accentColor="cobalt"
            action={
              evidence.length > 0 ? (
                <Link
                  to="/evidence"
                  className="text-xs font-bold text-[#315BFA] hover:underline"
                >
                  Inspect Evidence →
                </Link>
              ) : undefined
            }
          />
          <CardContent>
            {evidence.length > 0 ? (
              <ul className="space-y-2.5">
                {evidence.map((ev, idx) => (
                  <li
                    key={ev.evidence_id || idx}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[#E9E7F1] bg-[#F7F7FC] px-3.5 py-2.5 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="truncate font-mono text-[11px] font-bold text-[#315BFA]">
                        {ev.document_id || ev.evidence_id}
                      </div>
                      <div className="truncate text-[11px] text-[#707085]">
                        {ev.text}
                      </div>
                    </div>
                    <Badge tone="neutral" className="shrink-0">
                      {ev.source_type || 'source'}
                    </Badge>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-[#707085]">
                No retrieved source passages were returned in this response.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </section>
  )
}

export default ResearchResultsPanel
