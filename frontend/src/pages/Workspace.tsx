import { useState, type FormEvent } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  Activity,
  ArrowUpRight,
  BookOpen,
  Clock,
  FileCheck2,
  History,
  LoaderCircle,
  Plus,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import { Link } from 'react-router-dom'

import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'
import { Card, CardContent, CardHeader } from '../components/ui/Card'
import EmptyState from '../components/ui/EmptyState'
import ErrorState from '../components/ui/ErrorState'
import MetricCard from '../components/ui/MetricCard'
import ResearchResultsPanel from '../components/analysis/ResearchResultsPanel'
import { useAnalysisContext } from '../context/useAnalysisContext'
import { useAskQuestion } from '../hooks/useAskQuestion'
import {
  fetchHealthDetail,
  fetchHistory,
  getApiErrorMessage,
} from '../services/api'
import { formatVerdictLabel, getVerdictTone } from '../utils/verdict'

const promptSuggestions = [
  {
    text: 'Does aspirin reduce cardiovascular events?',
    tone: 'bg-[#F0EDFF] text-[#6845F5] border-[#DCD4FF] hover:bg-[#E4DEFF]',
  },
  {
    text: 'What are the blood pressure cutoffs for diagnosing hypertension?',
    tone: 'bg-[#EDF2FF] text-[#315BFA] border-[#CEDBFF] hover:bg-[#DFE8FF]',
  },
  {
    text: 'Assess the evidence for early statin therapy',
    tone: 'bg-[#E9FAF4] text-[#118C67] border-[#BBEEDB] hover:bg-[#D7F5EA]',
  },
]

function Workspace() {
  const [question, setQuestion] = useState('')
  const [externalContext, setExternalContext] = useState('')
  const analysis = useAskQuestion()
  const {
    response: contextResponse,
    question: contextQuestion,
    setAnalysis,
    clearAnalysis,
  } = useAnalysisContext()

  const activeResponse = analysis.data ?? contextResponse
  const activeQuestion = question.trim() || contextQuestion || 'Research query'

  const historyQuery = useQuery({
    queryKey: ['workspace-history'],
    queryFn: () => fetchHistory(8),
  })

  const healthQuery = useQuery({
    queryKey: ['workspace-health'],
    queryFn: fetchHealthDetail,
  })

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const cleanedQuestion = question.trim()
    if (!cleanedQuestion || analysis.isPending) return

    analysis.mutate(
      {
        query: cleanedQuestion,
        ...(externalContext.trim()
          ? { external_context: externalContext.trim() }
          : {}),
      },
      {
        onSuccess: (data) => {
          setAnalysis(cleanedQuestion, data)
          historyQuery.refetch()
        },
      },
    )
  }

  const handleReset = () => {
    analysis.reset()
    clearAnalysis()
    setQuestion('')
    setExternalContext('')
    window.setTimeout(() => {
      document.getElementById('workspace-question')?.focus()
    }, 50)
  }

  const stats = historyQuery.data?.statistics
  const recentQueries = historyQuery.data?.queries ?? []

  return (
    <div className="space-y-10">
      {/* A. Editorial Page Introduction */}
      <section className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#F0EDFF] px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-[#6845F5]">
            <Sparkles size={12} />
            Bold Scientific Intelligence
          </div>
          <h1 className="font-display mt-3.5 text-3xl font-extrabold tracking-tight text-[#171725] sm:text-5xl sm:leading-[1.08]">
            Evidence Intelligence{' '}
            <span className="bg-gradient-to-r from-[#6845F5] to-[#315BFA] bg-clip-text text-transparent">
              Workspace
            </span>
          </h1>
          <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-[#707085]">
            Investigate medical claims, evaluate peer-reviewed scientific
            literature, and validate numerical findings with transparent,
            claim-level verification.
          </p>
        </div>

        <Button
          variant="secondary"
          size="md"
          onClick={handleReset}
          className="shrink-0 self-start sm:self-end"
        >
          <Plus size={15} className="text-[#6845F5]" />
          New Research
        </Button>
      </section>

      {/* B. Research Query Experience */}
      <section className="rounded-3xl border border-[#DFD8FF] bg-gradient-to-br from-[#F0EDFF] via-[#F7F7FC] to-[#EDF2FF] p-6 shadow-[0_12px_40px_rgba(104,69,245,0.08)] sm:p-8">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="font-display text-xl font-extrabold text-[#171725] sm:text-2xl">
              What would you like to investigate?
            </h2>
            <span className="text-xs font-semibold text-[#6845F5]">
              Multi-source NLI + Numerical Engine
            </span>
          </div>

          <div className="rounded-2xl border border-[#E9E7F1] bg-[#FFFFFF] p-3 shadow-[0_4px_18px_rgba(23,23,37,0.04)] transition-all focus-within:border-[#6845F5] focus-within:ring-4 focus-within:ring-[#6845F5]/10">
            <textarea
              id="workspace-question"
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              placeholder="Enter a clinical research question or medical claim to verify against guidelines and peer-reviewed studies..."
              rows={3}
              required
              disabled={analysis.isPending}
              aria-label="Research question"
              className="w-full resize-y border-0 bg-transparent px-2 py-1.5 text-[15px] text-[#171725] placeholder-[#707085] focus:outline-none disabled:opacity-60"
            />

            <details className="mt-2 rounded-xl border border-[#E9E7F1] bg-[#F7F7FC] px-3.5 py-2.5">
              <summary className="cursor-pointer select-none text-xs font-semibold text-[#707085] hover:text-[#171725]">
                + Provide external context (optional, marked unverified)
              </summary>
              <textarea
                value={externalContext}
                onChange={(event) => setExternalContext(event.target.value)}
                placeholder="Paste clinical abstracts, trial excerpts, or guideline text to evaluate..."
                rows={3}
                disabled={analysis.isPending}
                className="mt-2.5 w-full resize-y rounded-xl border border-[#E9E7F1] bg-[#FFFFFF] px-3 py-2 text-xs text-[#171725] placeholder-[#707085] focus:border-[#6845F5] focus:outline-none"
              />
            </details>

            <div className="mt-3 flex flex-col gap-3 border-t border-[#E9E7F1] pt-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#707085]">
                  Try:
                </span>
                {promptSuggestions.map((item) => (
                  <button
                    key={item.text}
                    type="button"
                    onClick={() => setQuestion(item.text)}
                    className={`rounded-full border px-3 py-1 text-[11px] font-semibold transition-all ${item.tone}`}
                  >
                    {item.text}
                  </button>
                ))}
              </div>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                disabled={!question.trim() || analysis.isPending}
                className="shrink-0"
              >
                {analysis.isPending ? (
                  <>
                    <LoaderCircle size={16} className="spin-icon" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    Analyze Claim
                    <ArrowUpRight size={16} />
                  </>
                )}
              </Button>
            </div>
          </div>
        </form>
      </section>

      {analysis.isError && (
        <ErrorState
          title="Analysis could not be completed"
          message={getApiErrorMessage(analysis.error)}
          hint="Verify that the FastAPI backend is running and VITE_API_BASE_URL is configured."
          retryDisabled={!question.trim() || analysis.isPending}
          onRetry={() => {
            const cleaned = question.trim()
            if (!cleaned) return
            analysis.mutate(
              {
                query: cleaned,
                ...(externalContext.trim()
                  ? { external_context: externalContext.trim() }
                  : {}),
              },
              {
                onSuccess: (data) => {
                  setAnalysis(cleaned, data)
                  historyQuery.refetch()
                },
              },
            )
          }}
        />
      )}

      {/* Structured Research Results */}
      {activeResponse && (
        <ResearchResultsPanel
          question={activeQuestion}
          response={activeResponse}
          onReset={handleReset}
        />
      )}

      {/* C. Workspace Statistics (real data from /api/v1/history) */}
      {stats && typeof stats.total_queries === 'number' && (
        <section className="space-y-4">
          <div className="flex items-end justify-between">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#315BFA]">
                Telemetry
              </div>
              <h2 className="font-display text-xl font-extrabold text-[#171725]">
                Workspace Statistics
              </h2>
            </div>
            <span className="text-xs text-[#707085]">
              Persisted verification sessions
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <MetricCard
              label="Research Sessions"
              value={String(stats.total_queries ?? 0)}
              description="Total persisted queries in database"
              icon={History}
              tone="violet"
            />
            <MetricCard
              label="Avg Hallucination Score"
              value={
                typeof stats.avg_hallucination_score === 'number'
                  ? stats.avg_hallucination_score.toFixed(3)
                  : '—'
              }
              description="Mean heuristic across recorded runs"
              icon={Activity}
              tone="cobalt"
            />
            <MetricCard
              label="Controlled Refusals"
              value={String(stats.refusal_count ?? 0)}
              description="Abstentions on ungrounded queries"
              icon={ShieldCheck}
              tone="coral"
            />
            <MetricCard
              label="Average Latency"
              value={
                typeof stats.avg_latency_ms === 'number'
                  ? `${Math.round(stats.avg_latency_ms)} ms`
                  : '—'
              }
              description="Mean end-to-end pipeline duration"
              icon={Clock}
              tone="mint"
            />
          </div>
        </section>
      )}

      {/* D. Recent Research Activity & E. Evidence Intelligence */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-8">
          <CardHeader
            title="Recent Research Activity"
            description="Latest persisted queries from the ParmanaAI verification log"
            accentColor="violet"
          />
          <CardContent>
            {historyQuery.isLoading ? (
              <div className="flex items-center gap-2.5 py-6 text-xs font-medium text-[#707085]">
                <LoaderCircle size={15} className="spin-icon text-[#6845F5]" />
                Loading recent research sessions...
              </div>
            ) : historyQuery.isError ? (
              <EmptyState
                icon={History}
                title="History unavailable"
                description="Could not retrieve recent sessions from /api/v1/history. Ensure the backend is running."
              />
            ) : recentQueries.length > 0 ? (
              <div className="divide-y divide-[#E9E7F1]">
                {recentQueries.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between gap-3 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => {
                          setQuestion(item.user_query)
                          document.getElementById('workspace-question')?.focus()
                        }}
                        className="truncate text-left text-sm font-bold text-[#171725] transition-colors hover:text-[#6845F5]"
                      >
                        {item.user_query}
                      </button>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-[#707085]">
                        <span>
                          {item.created_at
                            ? new Date(item.created_at).toLocaleString()
                            : 'Timestamp unavailable'}
                        </span>
                        {typeof item.hallucination_score === 'number' && (
                          <span className="font-mono font-semibold text-[#171725] tabular-nums">
                            · Hallucination: {item.hallucination_score.toFixed(3)}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      {item.query_mode && (
                        <Badge tone={getVerdictTone(item.query_mode)}>
                          {formatVerdictLabel(item.query_mode)}
                        </Badge>
                      )}
                      {Boolean(item.is_refusal) && (
                        <Badge tone="warning">Refusal</Badge>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={History}
                title="No persisted research sessions yet"
                description="Submit a research question above to create your first verified analysis record."
              />
            )}
          </CardContent>
        </Card>

        <Card tint="subtle" className="lg:col-span-4">
          <CardHeader
            title="Evidence Intelligence"
            description="Knowledge base & pipeline status"
            accentColor="cobalt"
          />
          <CardContent className="space-y-4">
            <div className="space-y-2.5 rounded-2xl border border-[#E9E7F1] bg-[#FFFFFF] p-4 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-medium text-[#707085]">Vector Store</span>
                <Badge
                  tone={getVerdictTone(
                    healthQuery.data?.components?.vector_store,
                  )}
                >
                  {formatVerdictLabel(
                    healthQuery.data?.components?.vector_store ?? 'Unknown',
                  )}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-medium text-[#707085]">LLM Provider</span>
                <span className="font-mono font-bold text-[#171725]">
                  {healthQuery.data?.components?.llm_provider || '—'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-medium text-[#707085]">API Version</span>
                <span className="font-mono font-bold text-[#171725]">
                  {healthQuery.data?.version || '—'}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#707085]">
                Explore Modules
              </div>
              <Link
                to="/claims"
                className="flex items-center justify-between rounded-xl border border-[#E9E7F1] bg-[#FFFFFF] px-3.5 py-2.5 text-xs font-bold text-[#171725] transition-all hover:border-[#6845F5] hover:text-[#6845F5]"
              >
                <span className="flex items-center gap-2">
                  <FileCheck2 size={15} className="text-[#6845F5]" />
                  Claim Explorer
                </span>
                <span>→</span>
              </Link>
              <Link
                to="/evidence"
                className="flex items-center justify-between rounded-xl border border-[#E9E7F1] bg-[#FFFFFF] px-3.5 py-2.5 text-xs font-bold text-[#171725] transition-all hover:border-[#315BFA] hover:text-[#315BFA]"
              >
                <span className="flex items-center gap-2">
                  <BookOpen size={15} className="text-[#315BFA]" />
                  Evidence Explorer
                </span>
                <span>→</span>
              </Link>
              <Link
                to="/evaluation"
                className="flex items-center justify-between rounded-xl border border-[#E9E7F1] bg-[#FFFFFF] px-3.5 py-2.5 text-xs font-bold text-[#171725] transition-all hover:border-[#43CFA4] hover:text-[#118C67]"
              >
                <span className="flex items-center gap-2">
                  <Activity size={15} className="text-[#43CFA4]" />
                  Evaluation Benchmarks
                </span>
                <span>→</span>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default Workspace
