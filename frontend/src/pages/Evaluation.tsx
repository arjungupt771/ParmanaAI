import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  Activity,
  BarChart3,
  CheckCircle2,
  Clock,
  ShieldCheck,
} from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

import Badge from '../components/ui/Badge'
import { Card, CardContent, CardHeader } from '../components/ui/Card'
import DataTable, { type ColumnDef } from '../components/ui/DataTable'
import EmptyState from '../components/ui/EmptyState'
import ErrorState from '../components/ui/ErrorState'
import LoadingState from '../components/ui/LoadingState'
import MetricCard from '../components/ui/MetricCard'
import Modal from '../components/ui/Modal'
import PageHeader from '../components/ui/PageHeader'
import {
  fetchBenchmarks,
  fetchMetrics,
  getApiErrorMessage,
} from '../services/api'
import type { BenchmarkExperiment } from '../types/verification'

function formatPct(val?: number): string {
  if (typeof val !== 'number' || !Number.isFinite(val)) return '—'
  return `${(val * 100).toFixed(1)}%`
}

function Evaluation() {
  const [selectedExp, setSelectedExp] = useState<BenchmarkExperiment | null>(
    null,
  )

  const benchmarksQuery = useQuery({
    queryKey: ['evaluation-benchmarks'],
    queryFn: fetchBenchmarks,
  })

  const metricsQuery = useQuery({
    queryKey: ['evaluation-metrics'],
    queryFn: fetchMetrics,
  })

  const experiments = useMemo<BenchmarkExperiment[]>(
    () =>
      benchmarksQuery.data?.results ??
      benchmarksQuery.data?.experiments ??
      [],
    [benchmarksQuery.data],
  )

  const summary = useMemo(() => {
    if (experiments.length === 0) return null
    const recalls = experiments
      .map((e) => e.retrieval_recall_at_3 ?? e.recall_at_3)
      .filter((v): v is number => typeof v === 'number')
    const hallucinations = experiments
      .map((e) => e.hallucination_score)
      .filter((v): v is number => typeof v === 'number')

    return {
      total: experiments.length,
      bestRecall: recalls.length ? Math.max(...recalls) : undefined,
      lowestHallucination: hallucinations.length
        ? Math.min(...hallucinations)
        : undefined,
    }
  }, [experiments])

  const chartData = useMemo(
    () =>
      experiments.map((exp, idx) => ({
        id: exp.experiment_id || exp.experiment || `Exp_${idx + 1}`,
        hallucination: Number(
          ((exp.hallucination_score ?? 0) * 100).toFixed(1),
        ),
        refusal: Number(((exp.refusal_accuracy ?? 0) * 100).toFixed(1)),
        recall: Number(
          (
            (exp.retrieval_recall_at_3 ?? exp.recall_at_3 ?? 0) * 100
          ).toFixed(1),
        ),
      })),
    [experiments],
  )

  const columns: ColumnDef<BenchmarkExperiment>[] = [
    {
      key: 'id',
      header: 'Experiment',
      render: (row, idx) => (
        <span className="font-mono text-xs font-bold text-[#6845F5]">
          {row.experiment_id || row.experiment || `Exp ${idx + 1}`}
        </span>
      ),
    },
    {
      key: 'name',
      header: 'Configuration',
      render: (row) => (
        <div>
          <div className="text-xs font-bold text-[#171725]">
            {row.name || row.configuration || 'Unnamed'}
          </div>
          {row.description && (
            <div className="mt-0.5 max-w-xs truncate text-[11px] text-[#707085]">
              {row.description}
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'recall',
      header: 'Recall@3',
      align: 'right',
      render: (row) => (
        <span className="font-mono text-xs font-bold tabular-nums">
          {formatPct(row.retrieval_recall_at_3 ?? row.recall_at_3)}
        </span>
      ),
    },
    {
      key: 'mrr',
      header: 'MRR',
      align: 'right',
      render: (row) => {
        const val = row.retrieval_mrr ?? row.mrr
        return (
          <span className="font-mono text-xs font-bold tabular-nums">
            {typeof val === 'number' ? val.toFixed(3) : '—'}
          </span>
        )
      },
    },
    {
      key: 'refusal',
      header: 'Refusal Acc.',
      align: 'right',
      render: (row) => (
        <span className="font-mono text-xs font-bold text-[#315BFA] tabular-nums">
          {formatPct(row.refusal_accuracy)}
        </span>
      ),
    },
    {
      key: 'hallucination',
      header: 'Hallucination',
      align: 'right',
      render: (row) => {
        const val = row.hallucination_score
        return (
          <Badge
            tone={
              typeof val === 'number' && val === 0
                ? 'success'
                : typeof val === 'number' && val > 0.2
                  ? 'error'
                  : 'warning'
            }
          >
            {typeof val === 'number' ? val.toFixed(3) : '—'}
          </Badge>
        )
      },
    },
    {
      key: 'latency',
      header: 'Latency / Query',
      align: 'right',
      render: (row) => {
        const lat = row.latency_per_query_ms ?? row.avg_latency_ms
        return (
          <span className="font-mono text-xs text-[#707085] tabular-nums">
            {typeof lat === 'number' ? `${lat.toFixed(2)} ms` : '—'}
          </span>
        )
      },
    },
  ]

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="QUALITY / BENCHMARKING"
        title="Evaluation Center"
        description="Inspect empirical ablation benchmarks, retrieval recall, refusal accuracy, and live runtime observability metrics."
      />

      {benchmarksQuery.isLoading ? (
        <LoadingState
          label="Loading evaluation benchmarks..."
          sublabel="Fetching ablation results from /api/v1/benchmarks"
        />
      ) : benchmarksQuery.isError ? (
        <ErrorState
          title="Could not load evaluation benchmarks"
          message={getApiErrorMessage(benchmarksQuery.error)}
          onRetry={() => benchmarksQuery.refetch()}
        />
      ) : experiments.length === 0 ? (
        <EmptyState
          icon={BarChart3}
          title="No evaluation benchmark results found"
          description={
            benchmarksQuery.data?.message ||
            'Ablation benchmark results have not been generated yet on the backend.'
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <MetricCard
              label="Experiments"
              value={String(summary?.total ?? 0)}
              description={
                benchmarksQuery.data?.timestamp
                  ? `Run ${benchmarksQuery.data.timestamp}`
                  : 'Evaluated configurations'
              }
              icon={BarChart3}
              tone="violet"
            />
            <MetricCard
              label="Peak Recall@3"
              value={formatPct(summary?.bestRecall)}
              description="Highest retrieval recall achieved"
              icon={CheckCircle2}
              tone="cobalt"
            />
            <MetricCard
              label="Lowest Hallucination"
              value={
                typeof summary?.lowestHallucination === 'number'
                  ? summary.lowestHallucination.toFixed(3)
                  : '—'
              }
              description="Best hallucination score achieved"
              icon={ShieldCheck}
              tone="mint"
            />
            <MetricCard
              label="Live Session Queries"
              value={String(metricsQuery.data?.total_queries ?? 0)}
              description={
                typeof metricsQuery.data?.avg_latency_ms === 'number'
                  ? `Avg latency ${Math.round(metricsQuery.data.avg_latency_ms)} ms`
                  : 'Current backend process metrics'
              }
              icon={Clock}
              tone="orange"
            />
          </div>

          <Card>
            <CardHeader
              title="Ablation Performance Comparison (%)"
              description="Retrieval Recall@3, Refusal Accuracy, and Hallucination Rate across Experiments A–I"
              accentColor="violet"
            />
            <CardContent className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  margin={{ top: 10, right: 12, left: -12, bottom: 0 }}
                >
                  <CartesianGrid
                    stroke="#E9E7F1"
                    strokeDasharray="3 3"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="id"
                    tick={{ fill: '#707085', fontSize: 11 }}
                    axisLine={{ stroke: '#E9E7F1' }}
                    tickLine={false}
                  />
                  <YAxis
                    domain={[0, 100]}
                    tick={{ fill: '#707085', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    unit="%"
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
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Bar
                    dataKey="recall"
                    name="Recall@3 (%)"
                    fill="#315BFA"
                    radius={[5, 5, 0, 0]}
                  />
                  <Bar
                    dataKey="refusal"
                    name="Refusal Accuracy (%)"
                    fill="#43CFA4"
                    radius={[5, 5, 0, 0]}
                  />
                  <Bar
                    dataKey="hallucination"
                    name="Hallucination (%)"
                    fill="#FF625E"
                    radius={[5, 5, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-lg font-extrabold text-[#171725]">
                  Detailed Experiment Reports
                </h2>
                <p className="text-xs text-[#707085]">
                  Click any experiment row to inspect full configuration metrics
                </p>
              </div>
              <Activity size={16} className="text-[#6845F5]" />
            </div>

            <DataTable
              columns={columns}
              data={experiments}
              getRowKey={(row, idx) =>
                row.experiment_id || row.experiment || String(idx)
              }
              onRowClick={(row) => setSelectedExp(row)}
            />
          </section>
        </>
      )}

      <Modal
        open={Boolean(selectedExp)}
        onClose={() => setSelectedExp(null)}
        title={
          selectedExp?.experiment_id
            ? `${selectedExp.experiment_id} — ${selectedExp.name || ''}`
            : 'Experiment Report'
        }
        subtitle={selectedExp?.description}
      >
        {selectedExp && (
          <pre className="max-h-96 overflow-auto rounded-xl bg-[#171725] p-4 font-mono text-xs text-[#E9E7F1]">
            {JSON.stringify(selectedExp, null, 2)}
          </pre>
        )}
      </Modal>
    </div>
  )
}

export default Evaluation
