import { useMemo, useState } from 'react'
import { FileCheck2, LayoutGrid, Table2 } from 'lucide-react'
import { Link } from 'react-router-dom'

import ClaimResultCard from '../components/claims/ClaimResultCard'
import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'
import DataTable, { type ColumnDef } from '../components/ui/DataTable'
import EmptyState from '../components/ui/EmptyState'
import MetricCard from '../components/ui/MetricCard'
import Modal from '../components/ui/Modal'
import PageHeader from '../components/ui/PageHeader'
import SearchInput from '../components/ui/SearchInput'
import Tabs from '../components/ui/Tabs'
import { useAnalysisContext } from '../context/useAnalysisContext'
import { formatVerdictLabel, getVerdictTone } from '../utils/verdict'
import type { ClaimRecord } from '../types/verification'

const filters = [
  { id: 'ALL', label: 'All' },
  { id: 'SUPPORTED', label: 'Supported' },
  { id: 'CONTRADICTED', label: 'Contradicted' },
  { id: 'INSUFFICIENT_EVIDENCE', label: 'Insufficient' },
  { id: 'INCONCLUSIVE', label: 'Inconclusive' },
  { id: 'OTHER', label: 'Other' },
] as const

type FilterId = (typeof filters)[number]['id']

function getClaimText(claim: ClaimRecord): string {
  return (
    claim.claim_text ||
    claim.claim ||
    claim.original_sentence ||
    'Claim text unavailable'
  )
}

function Claims() {
  const { response, question } = useAnalysisContext()
  const [activeFilter, setActiveFilter] = useState<FilterId>('ALL')
  const [searchTerm, setSearchTerm] = useState('')
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards')
  const [selectedClaim, setSelectedClaim] = useState<{
    claim: ClaimRecord
    index: number
  } | null>(null)

  const claims = useMemo(() => response?.claims ?? [], [response?.claims])

  const filteredClaims = useMemo(() => {
    const query = searchTerm.trim().toLowerCase()

    return claims.filter((claim) => {
      const verdict = (
        claim.combined_verdict ??
        claim.verdict ??
        'OTHER'
      ).toUpperCase()

      let matchesFilter = true
      if (activeFilter === 'OTHER') {
        matchesFilter = ![
          'SUPPORTED',
          'CONTRADICTED',
          'INSUFFICIENT_EVIDENCE',
          'INCONCLUSIVE',
        ].includes(verdict)
      } else if (activeFilter === 'INCONCLUSIVE') {
        matchesFilter =
          verdict.includes('INCONCLUSIVE') ||
          verdict.includes('CONTEXT_MISMATCH') ||
          verdict.includes('CONFLICTING')
      } else if (activeFilter !== 'ALL') {
        matchesFilter = verdict === activeFilter
      }

      if (!matchesFilter) return false
      if (!query) return true

      return (
        getClaimText(claim).toLowerCase().includes(query) ||
        (claim.claim_id ?? '').toLowerCase().includes(query) ||
        verdict.toLowerCase().includes(query)
      )
    })
  }, [claims, activeFilter, searchTerm])

  const tableColumns: ColumnDef<ClaimRecord>[] = [
    {
      key: 'id',
      header: 'Claim ID',
      render: (claim, idx) => (
        <span className="font-mono text-xs font-bold text-[#6845F5]">
          {claim.claim_id || `CLM-${idx + 1}`}
        </span>
      ),
    },
    {
      key: 'text',
      header: 'Claim Statement',
      render: (claim) => (
        <div className="max-w-md text-xs font-semibold text-[#171725]">
          {getClaimText(claim)}
        </div>
      ),
    },
    {
      key: 'verdict',
      header: 'Combined Verdict',
      render: (claim) => {
        const v = claim.combined_verdict ?? claim.verdict
        return <Badge tone={getVerdictTone(v)}>{formatVerdictLabel(v)}</Badge>
      },
    },
    {
      key: 'numerical',
      header: 'Numerical',
      render: (claim) => (
        <span className="text-xs font-medium text-[#707085]">
          {formatVerdictLabel(claim.numerical_assessment?.verdict)}
        </span>
      ),
    },
    {
      key: 'evidence_count',
      header: 'Evidence',
      align: 'right',
      render: (claim) => (
        <span className="font-mono text-xs font-bold text-[#171725] tabular-nums">
          {claim.evidence_assessments?.length ?? claim.supporting_sources ?? 0}
        </span>
      ),
    },
  ]

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="INTELLIGENCE / VERIFICATION"
        title="Claim Explorer"
        description="Inspect atomic medical claims extracted from the response along with their NLI, numerical, and provenance verification verdicts."
        action={
          response ? (
            <div className="flex items-center gap-1 rounded-xl border border-[#E9E7F1] bg-[#F7F7FC] p-1">
              <button
                type="button"
                onClick={() => setViewMode('cards')}
                aria-label="Card view"
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                  viewMode === 'cards'
                    ? 'bg-[#FFFFFF] text-[#6845F5] shadow-xs'
                    : 'text-[#707085] hover:text-[#171725]'
                }`}
              >
                <LayoutGrid size={13} />
                Cards
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                aria-label="Table view"
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                  viewMode === 'table'
                    ? 'bg-[#FFFFFF] text-[#6845F5] shadow-xs'
                    : 'text-[#707085] hover:text-[#171725]'
                }`}
              >
                <Table2 size={13} />
                Table
              </button>
            </div>
          ) : undefined
        }
      />

      {!response ? (
        <EmptyState
          icon={FileCheck2}
          title="No claims available"
          description="Submit a research query in the Overview workspace to inspect extracted claims and their verification verdicts."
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
          <div className="rounded-2xl border border-[#DFD8FF] bg-[#F0EDFF]/60 px-5 py-4">
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#6845F5]">
              Analyzed Query
            </div>
            <p className="font-display mt-1 text-base font-bold text-[#171725]">
              {question || 'Previous research query'}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <MetricCard
              label="Total Claims"
              value={String(claims.length)}
              description="Extracted from generated response"
              icon={FileCheck2}
              tone="violet"
            />
            <MetricCard
              label="Matching Filter"
              value={String(filteredClaims.length)}
              description="Visible under active search & filter"
              icon={FileCheck2}
              tone="cobalt"
            />
            <MetricCard
              label="Hallucination Score"
              value={response.hallucination_score.toFixed(3)}
              description="Project-level verification heuristic"
              icon={FileCheck2}
              tone={response.hallucination_score === 0 ? 'mint' : 'orange'}
            />
          </div>

          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <Tabs
              activeId={activeFilter}
              onChange={(id) => setActiveFilter(id as FilterId)}
              items={filters}
            />
            <SearchInput
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="Search claims or IDs..."
              ariaLabel="Search claims"
              className="w-full lg:w-72"
            />
          </div>

          {filteredClaims.length > 0 ? (
            viewMode === 'table' ? (
              <DataTable
                columns={tableColumns}
                data={filteredClaims}
                getRowKey={(claim, idx) => claim.claim_id || String(idx)}
                onRowClick={(claim) => {
                  const idx = claims.indexOf(claim)
                  setSelectedClaim({ claim, index: idx >= 0 ? idx : 0 })
                }}
              />
            ) : (
              <div className="space-y-4">
                {filteredClaims.map((claim, index) => (
                  <ClaimResultCard
                    key={claim.claim_id || index}
                    claim={claim}
                    index={index}
                  />
                ))}
              </div>
            )
          ) : (
            <EmptyState
              icon={FileCheck2}
              title="No claims match this filter"
              description="Try clearing your search query or selecting a different verdict category."
            />
          )}
        </>
      )}

      <Modal
        open={Boolean(selectedClaim)}
        onClose={() => setSelectedClaim(null)}
        title={selectedClaim?.claim.claim_id || 'Claim Inspection'}
        subtitle="Detailed NLI, numerical, and provenance verification"
        maxWidthClass="max-w-3xl"
      >
        {selectedClaim && (
          <ClaimResultCard
            claim={selectedClaim.claim}
            index={selectedClaim.index}
          />
        )}
      </Modal>
    </div>
  )
}

export default Claims
