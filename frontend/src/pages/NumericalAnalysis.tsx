import { useMemo } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  CircleHelp,
  FlaskConical,
  Info,
  XCircle,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'
import { Card, CardContent, CardHeader } from '../components/ui/Card'
import DataTable, { type ColumnDef } from '../components/ui/DataTable'
import EmptyState from '../components/ui/EmptyState'
import MetricCard from '../components/ui/MetricCard'
import PageHeader from '../components/ui/PageHeader'
import { useAnalysisContext } from '../context/useAnalysisContext'
import { formatVerdictLabel, getVerdictTone } from '../utils/verdict'
import type { ClaimRecord, NumericalAssessment } from '../types/verification'

function VerdictIcon({ verdict }: { verdict?: string }) {
  switch (verdict?.toUpperCase()) {
    case 'NUMERICALLY_CONSISTENT':
      return <CheckCircle2 size={17} className="shrink-0 text-[#43CFA4]" />
    case 'NUMERICAL_DISCREPANCY':
      return <XCircle size={17} className="shrink-0 text-[#FF625E]" />
    case 'CONTEXT_MISMATCH':
    case 'CONFLICTING_EVIDENCE':
    case 'CONFLICTING_SIGNALS':
      return <AlertTriangle size={17} className="shrink-0 text-[#FF9B42]" />
    default:
      return <CircleHelp size={17} className="shrink-0 text-[#707085]" />
  }
}

function getClaimText(claim: ClaimRecord): string {
  return (
    claim.claim_text ||
    claim.claim ||
    claim.original_sentence ||
    'Claim text unavailable'
  )
}

interface AssessmentRow {
  claim: ClaimRecord
  index: number
  assessment: NumericalAssessment
}

function AssessmentCard({ claim, index, assessment }: AssessmentRow) {
  const metrics = [
    ['Source assessments', assessment.source_assessment_count],
    ['Unique documents', assessment.unique_document_count],
    ['Consistent sources', assessment.consistent_source_count],
    ['Discrepant sources', assessment.discrepant_source_count],
    ['Context mismatches', assessment.context_mismatch_count],
    ['Inconclusive sources', assessment.inconclusive_source_count],
    ['No numerical evidence', assessment.no_numerical_evidence_count],
  ] as const

  return (
    <article className="space-y-4 rounded-2xl border border-[#E9E7F1] bg-[#FFFFFF] p-5 shadow-[0_2px_12px_rgba(23,23,37,0.03)]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#FFF5EA] text-[#FF9B42]">
            <FlaskConical size={15} />
          </span>
          <span className="font-mono text-xs font-bold text-[#171725]">
            {claim.claim_id || `CLAIM-${index + 1}`}
          </span>
        </div>

        <Badge tone={getVerdictTone(assessment.verdict)}>
          {formatVerdictLabel(assessment.verdict)}
        </Badge>
      </div>

      <p className="font-display text-[15px] font-bold text-[#171725]">
        {getClaimText(claim)}
      </p>

      <div className="flex items-start gap-2.5 rounded-xl border border-[#FFE1C2] bg-[#FFF5EA]/60 p-3.5 text-xs">
        <VerdictIcon verdict={assessment.verdict} />
        <p className="leading-relaxed text-[#171725]">
          {assessment.reason || 'No assessment explanation was returned.'}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-7">
        {metrics.map(([label, value]) => (
          <div
            key={label}
            className="rounded-xl border border-[#E9E7F1] bg-[#F7F7FC] px-3 py-2"
          >
            <div className="text-[10px] font-semibold text-[#707085]">
              {label}
            </div>
            <div className="mt-0.5 text-sm font-extrabold text-[#171725] tabular-nums">
              {value ?? '—'}
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-6 border-t border-[#E9E7F1] pt-3 text-xs">
        <div>
          <span className="text-[#707085]">Clinical truth established: </span>
          <strong className="text-[#171725]">
            {assessment.clinical_truth_established === undefined
              ? 'Not specified'
              : assessment.clinical_truth_established
                ? 'Yes'
                : 'No'}
          </strong>
        </div>
        <div>
          <span className="text-[#707085]">
            Medical contradiction established:{' '}
          </span>
          <strong className="text-[#171725]">
            {assessment.medical_contradiction_established === undefined
              ? 'Not specified'
              : assessment.medical_contradiction_established
                ? 'Yes'
                : 'No'}
          </strong>
        </div>
      </div>

      {assessment.source_assessments &&
        assessment.source_assessments.length > 0 && (
          <details className="rounded-xl border border-[#E9E7F1] bg-[#F7F7FC] px-3.5 py-2.5 text-xs">
            <summary className="cursor-pointer text-[11px] font-bold text-[#707085] hover:text-[#171725]">
              Inspect source assessments ({assessment.source_assessments.length})
            </summary>
            <pre className="mt-2 max-h-60 overflow-auto rounded-lg bg-[#171725] p-3 font-mono text-[11px] text-[#E9E7F1]">
              {JSON.stringify(assessment.source_assessments, null, 2)}
            </pre>
          </details>
        )}
    </article>
  )
}

function NumericalAnalysis() {
  const { response, question } = useAnalysisContext()

  const assessments = useMemo<AssessmentRow[]>(() => {
    if (!response) return []
    return response.claims.flatMap((claim, index) => {
      if (!claim.numerical_assessment) return []
      return [{ claim, index, assessment: claim.numerical_assessment }]
    })
  }, [response])

  const counts = useMemo(() => {
    const count = (verdict: string) =>
      assessments.filter((item) => item.assessment.verdict === verdict).length
    return {
      total: assessments.length,
      consistent: count('NUMERICALLY_CONSISTENT'),
      discrepancy: count('NUMERICAL_DISCREPANCY'),
      contextMismatch: count('CONTEXT_MISMATCH'),
      inconclusive: count('INCONCLUSIVE'),
      noEvidence: count('NO_NUMERICAL_EVIDENCE'),
    }
  }, [assessments])

  const chartData = useMemo(
    () => [
      { name: 'Consistent', count: counts.consistent, color: '#43CFA4' },
      { name: 'Discrepancy', count: counts.discrepancy, color: '#FF625E' },
      { name: 'Mismatch', count: counts.contextMismatch, color: '#FF9B42' },
      { name: 'Inconclusive', count: counts.inconclusive, color: '#6845F5' },
      { name: 'No Data', count: counts.noEvidence, color: '#707085' },
    ],
    [counts],
  )

  const tableColumns: ColumnDef<AssessmentRow>[] = [
    {
      key: 'id',
      header: 'Claim',
      render: (row) => (
        <span className="font-mono text-xs font-bold text-[#6845F5]">
          {row.claim.claim_id || `CLAIM-${row.index + 1}`}
        </span>
      ),
    },
    {
      key: 'verdict',
      header: 'Numerical Verdict',
      render: (row) => (
        <Badge tone={getVerdictTone(row.assessment.verdict)}>
          {formatVerdictLabel(row.assessment.verdict)}
        </Badge>
      ),
    },
    {
      key: 'sources',
      header: 'Sources',
      align: 'right',
      render: (row) => (
        <span className="font-mono font-bold tabular-nums">
          {row.assessment.source_assessment_count ?? '—'}
        </span>
      ),
    },
    {
      key: 'consistent',
      header: 'Consistent',
      align: 'right',
      render: (row) => (
        <span className="font-mono font-bold text-[#118C67] tabular-nums">
          {row.assessment.consistent_source_count ?? '—'}
        </span>
      ),
    },
    {
      key: 'discrepant',
      header: 'Discrepant',
      align: 'right',
      render: (row) => (
        <span className="font-mono font-bold text-[#D93B37] tabular-nums">
          {row.assessment.discrepant_source_count ?? '—'}
        </span>
      ),
    },
    {
      key: 'mismatch',
      header: 'Mismatch',
      align: 'right',
      render: (row) => (
        <span className="font-mono font-bold text-[#C86A14] tabular-nums">
          {row.assessment.context_mismatch_count ?? '—'}
        </span>
      ),
    },
  ]

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="INTELLIGENCE / NUMERICAL VERIFICATION"
        title="Numerical Analysis"
        description="Examine extracted numerical metrics, lossless unit normalization, clinical context matching, and cross-source consistency."
      />

      {!response ? (
        <EmptyState
          icon={FlaskConical}
          title="No numerical analysis available"
          description="Run a research query in the Overview workspace to inspect claim-level numerical consistency results."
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
          <div className="rounded-2xl border border-[#FFE1C2] bg-[#FFF5EA]/70 px-5 py-4">
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#C86A14]">
              Analyzed Query
            </div>
            <p className="font-display mt-1 text-base font-bold text-[#171725]">
              {question || 'Previous research query'}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            <MetricCard
              label="Total Checks"
              value={String(counts.total)}
              description="Claims evaluated"
              icon={FlaskConical}
              tone="violet"
            />
            <MetricCard
              label="Consistent"
              value={String(counts.consistent)}
              description="Matched values & units"
              icon={CheckCircle2}
              tone="mint"
            />
            <MetricCard
              label="Discrepancies"
              value={String(counts.discrepancy)}
              description="Value or unit conflicts"
              icon={XCircle}
              tone={counts.discrepancy > 0 ? 'coral' : 'default'}
            />
            <MetricCard
              label="Context Mismatch"
              value={String(counts.contextMismatch)}
              description="Cohort or state mismatch"
              icon={AlertTriangle}
              tone="orange"
            />
            <MetricCard
              label="Inconclusive"
              value={String(counts.inconclusive)}
              description="Insufficient comparison"
              icon={CircleHelp}
              tone="cobalt"
            />
            <MetricCard
              label="No Evidence"
              value={String(counts.noEvidence)}
              description="No numerical data found"
              icon={Info}
              tone="default"
            />
          </div>

          {assessments.length > 0 ? (
            <>
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-5">
                <Card className="lg:col-span-2">
                  <CardHeader
                    title="Verdict Distribution"
                    description="Claim-level numerical assessment breakdown"
                    accentColor="orange"
                  />
                  <CardContent className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={chartData}
                        margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                      >
                        <CartesianGrid
                          stroke="#E9E7F1"
                          strokeDasharray="3 3"
                          vertical={false}
                        />
                        <XAxis
                          dataKey="name"
                          tick={{ fill: '#707085', fontSize: 11 }}
                          axisLine={{ stroke: '#E9E7F1' }}
                          tickLine={false}
                        />
                        <YAxis
                          allowDecimals={false}
                          tick={{ fill: '#707085', fontSize: 11 }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#FFFFFF',
                            borderColor: '#E9E7F1',
                            borderRadius: '12px',
                            fontSize: '12px',
                            color: '#171725',
                            boxShadow: '0 8px 24px rgba(23,23,37,0.08)',
                          }}
                        />
                        <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                          {chartData.map((entry) => (
                            <Cell key={entry.name} fill={entry.color} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                <div className="lg:col-span-3">
                  <DataTable
                    columns={tableColumns}
                    data={assessments}
                    getRowKey={(row) => row.claim.claim_id || String(row.index)}
                  />
                </div>
              </div>

              <div className="space-y-4">
                <h2 className="font-display text-lg font-extrabold text-[#171725]">
                  Detailed Numerical Assessments
                </h2>
                {assessments.map((item) => (
                  <AssessmentCard
                    key={item.claim.claim_id || item.index}
                    claim={item.claim}
                    index={item.index}
                    assessment={item.assessment}
                  />
                ))}
              </div>
            </>
          ) : (
            <EmptyState
              icon={FlaskConical}
              title="No numerical assessments returned"
              description="The backend response did not include numerical assessment objects for its claims."
            />
          )}

          <div className="flex items-start gap-3 rounded-2xl border border-[#CEDBFF] bg-[#EDF2FF]/70 p-4 text-xs">
            <Info size={16} className="mt-0.5 shrink-0 text-[#315BFA]" />
            <div>
              <strong className="text-[#171725]">
                Interpretation & Limitations
              </strong>
              <p className="mt-0.5 leading-relaxed text-[#707085]">
                Numerical verification is a consistency analysis across
                retrieved sources, not a determination of clinical truth. A
                missing numerical assessment, context mismatch, or inconclusive
                result must not be interpreted as proof that a claim is false.
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export default NumericalAnalysis
