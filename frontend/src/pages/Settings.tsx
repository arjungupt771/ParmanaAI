import { useState, type FormEvent } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import {
  CheckCircle2,
  Database,
  LoaderCircle,
  RefreshCw,
  Server,
  Settings as SettingsIcon,
  ShieldCheck,
  Upload,
} from 'lucide-react'

import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'
import { Card, CardContent, CardHeader } from '../components/ui/Card'
import PageHeader from '../components/ui/PageHeader'
import {
  API_BASE_URL,
  fetchHealthDetail,
  getApiErrorMessage,
  ingestDocument,
} from '../services/api'
import { formatVerdictLabel, getVerdictTone } from '../utils/verdict'

function Settings() {
  const [docTitle, setDocTitle] = useState('')
  const [docContent, setDocContent] = useState('')
  const [docFormat, setDocFormat] = useState('txt')

  const healthQuery = useQuery({
    queryKey: ['settings-health'],
    queryFn: fetchHealthDetail,
  })

  const ingestMutation = useMutation({
    mutationFn: () =>
      ingestDocument(
        docContent.trim(),
        docTitle.trim() || undefined,
        docFormat,
      ),
    onSuccess: () => {
      setDocTitle('')
      setDocContent('')
    },
  })

  const handleIngest = (e: FormEvent) => {
    e.preventDefault()
    if (!docContent.trim() || ingestMutation.isPending) return
    ingestMutation.mutate()
  }

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="CONFIGURATION"
        title="Settings"
        description="Manage backend connectivity, knowledge base document ingestion, and workspace governance."
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader
            title="Backend & API Connection"
            description="Live health check against FastAPI v1 endpoints"
            accentColor="violet"
            action={
              <Button
                variant="secondary"
                size="sm"
                onClick={() => healthQuery.refetch()}
                disabled={healthQuery.isFetching}
              >
                <RefreshCw
                  size={13}
                  className={healthQuery.isFetching ? 'spin-icon' : ''}
                />
                Test Connection
              </Button>
            }
          />
          <CardContent className="space-y-3 text-xs">
            <div className="flex items-center justify-between rounded-xl border border-[#E9E7F1] bg-[#F7F7FC] px-3.5 py-2.5">
              <span className="flex items-center gap-2 font-medium text-[#707085]">
                <Server size={14} className="text-[#6845F5]" />
                API Base URL
              </span>
              <code className="font-mono font-bold text-[#171725]">
                {API_BASE_URL}
              </code>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-[#E9E7F1] bg-[#F7F7FC] px-3.5 py-2.5">
              <span className="font-medium text-[#707085]">
                Connection Status
              </span>
              {healthQuery.isLoading ? (
                <Badge tone="neutral">Checking...</Badge>
              ) : healthQuery.isError ? (
                <Badge tone="error">Unreachable</Badge>
              ) : (
                <Badge tone={getVerdictTone(healthQuery.data?.status)}>
                  {formatVerdictLabel(healthQuery.data?.status ?? 'healthy')}
                </Badge>
              )}
            </div>

            {healthQuery.data?.components && (
              <div className="grid grid-cols-2 gap-2.5 pt-1">
                {Object.entries(healthQuery.data.components).map(
                  ([key, value]) => (
                    <div
                      key={key}
                      className="flex items-center justify-between rounded-xl border border-[#E9E7F1] bg-[#FFFFFF] px-3 py-2"
                    >
                      <span className="text-[11px] font-medium capitalize text-[#707085]">
                        {key.replaceAll('_', ' ')}
                      </span>
                      <Badge tone={getVerdictTone(value)}>
                        {formatVerdictLabel(value)}
                      </Badge>
                    </div>
                  ),
                )}
              </div>
            )}
          </CardContent>
        </Card>

        <Card tint="subtle">
          <CardHeader
            title="Workspace & Governance"
            description="Frontend environment and clinical safety boundaries"
            accentColor="mint"
          />
          <CardContent className="space-y-3 text-xs">
            <div className="flex items-center justify-between rounded-xl border border-[#E9E7F1] bg-[#FFFFFF] px-3.5 py-2.5">
              <span className="flex items-center gap-2 font-medium text-[#707085]">
                <SettingsIcon size={14} className="text-[#315BFA]" />
                Application
              </span>
              <strong className="text-[#171725]">
                ParmanaAI{' '}
                {healthQuery.data?.version
                  ? `v${healthQuery.data.version}`
                  : ''}
              </strong>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-[#E9E7F1] bg-[#FFFFFF] px-3.5 py-2.5">
              <span className="font-medium text-[#707085]">Frontend Stack</span>
              <strong className="text-[#171725]">
                React 19 · TypeScript · Tailwind CSS
              </strong>
            </div>

            <div className="space-y-1.5 rounded-xl border border-[#C2F0DF] bg-[#E9FAF4]/70 p-3.5">
              <div className="flex items-center gap-2 font-bold text-[#118C67]">
                <ShieldCheck size={15} />
                Safety & Clinical Disclaimer
              </div>
              <p className="leading-relaxed text-[#171725]/85">
                ParmanaAI is an experimental biomedical evidence-intelligence
                platform. Its outputs, NLI scores, and numerical checks are not
                a medical diagnosis, treatment recommendation, or substitute for
                qualified clinical judgment.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader
          title="Knowledge Base Ingestion"
          description="Register new clinical guidelines or research text via POST /api/v1/ingest"
          accentColor="cobalt"
        />
        <CardContent>
          <form onSubmit={handleIngest} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label
                  htmlFor="ingest-title"
                  className="mb-1.5 block text-xs font-bold text-[#171725]"
                >
                  Document Title (optional)
                </label>
                <input
                  id="ingest-title"
                  type="text"
                  value={docTitle}
                  onChange={(e) => setDocTitle(e.target.value)}
                  placeholder="e.g. 2026 WHO Hypertension Guideline Excerpt"
                  className="h-10 w-full rounded-xl border border-[#E9E7F1] bg-[#F7F7FC] px-3.5 text-xs text-[#171725] placeholder-[#707085] focus:border-[#6845F5] focus:bg-[#FFFFFF] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="ingest-format"
                  className="mb-1.5 block text-xs font-bold text-[#171725]"
                >
                  Format
                </label>
                <select
                  id="ingest-format"
                  value={docFormat}
                  onChange={(e) => setDocFormat(e.target.value)}
                  className="h-10 w-full rounded-xl border border-[#E9E7F1] bg-[#F7F7FC] px-3 text-xs font-medium text-[#171725] focus:border-[#6845F5] focus:bg-[#FFFFFF] focus:outline-none"
                >
                  <option value="txt">Plain Text (txt)</option>
                  <option value="md">Markdown (md)</option>
                  <option value="json">JSON (json)</option>
                  <option value="csv">CSV (csv)</option>
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="ingest-content"
                className="mb-1.5 block text-xs font-bold text-[#171725]"
              >
                Document Content
              </label>
              <textarea
                id="ingest-content"
                rows={4}
                required
                value={docContent}
                onChange={(e) => setDocContent(e.target.value)}
                placeholder="Paste clinical guideline text or research abstract to chunk and register..."
                className="w-full rounded-xl border border-[#E9E7F1] bg-[#F7F7FC] px-3.5 py-2.5 text-xs text-[#171725] placeholder-[#707085] focus:border-[#6845F5] focus:bg-[#FFFFFF] focus:outline-none"
              />
            </div>

            {ingestMutation.isError && (
              <p className="text-xs font-semibold text-[#FF625E]">
                {getApiErrorMessage(ingestMutation.error)}
              </p>
            )}

            {ingestMutation.isSuccess && (
              <div className="flex items-center gap-2 rounded-xl border border-[#C2F0DF] bg-[#E9FAF4] px-3.5 py-2.5 text-xs font-semibold text-[#118C67]">
                <CheckCircle2 size={15} />
                <span>
                  {String(
                    ingestMutation.data?.message ||
                      'Document registered successfully.',
                  )}
                </span>
              </div>
            )}

            <div className="flex flex-col gap-3 border-t border-[#E9E7F1] pt-3 sm:flex-row sm:items-center sm:justify-between">
              <span className="flex items-center gap-1.5 text-[11px] text-[#707085]">
                <Database size={13} className="text-[#315BFA]" />
                Duplicate documents are automatically detected by TrustManager
              </span>

              <Button
                type="submit"
                variant="primary"
                size="md"
                disabled={!docContent.trim() || ingestMutation.isPending}
              >
                {ingestMutation.isPending ? (
                  <>
                    <LoaderCircle size={14} className="spin-icon" />
                    Ingesting...
                  </>
                ) : (
                  <>
                    <Upload size={14} />
                    Ingest Document
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

export default Settings
