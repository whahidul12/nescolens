import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import {
  runDiagnosticsFn,
  type DiagnosticResults,
} from '#/features/nesco/functions/diagnostics.functions'

export const Route = createFileRoute('/diagnostics')({
  component: DiagnosticsPage,
})

function DiagnosticsPage() {
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState<DiagnosticResults | null>(null)
  const [error, setError] = useState<string | null>(null)

  const runDiagnostics = async () => {
    setLoading(true)
    setError(null)
    setResults(null)

    try {
      const data = await runDiagnosticsFn()
      setResults(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-blue-50 to-indigo-100 p-4 md:p-8">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-6 rounded-lg bg-white p-6 shadow-lg">
          <h1 className="mb-2 text-3xl font-bold text-gray-900">
            🔍 NESCO Connection Diagnostics
          </h1>
          <p className="text-gray-600">
            Diagnose why NESCO returns 403 on deployment but works locally
          </p>
        </div>

        {/* Action */}
        <div className="mb-6 rounded-lg bg-white p-6 shadow-lg">
          <button
            onClick={runDiagnostics}
            disabled={loading}
            className="w-full rounded-lg bg-indigo-600 px-8 py-3 font-semibold text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-gray-400 md:w-auto"
          >
            {loading ? '🔄 Running...' : '▶️ Run Diagnostics'}
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 rounded-lg border-l-4 border-red-500 bg-red-50 p-6">
            <h3 className="mb-2 text-lg font-semibold text-red-800">
              ❌ Error
            </h3>
            <p className="font-mono text-sm text-red-700">{error}</p>
          </div>
        )}

        {/* Results */}
        {results && (
          <>
            {/* Summary */}
            <div className="mb-6 rounded-lg bg-white p-6 shadow-lg">
              <h2 className="mb-4 text-2xl font-bold">📊 Summary</h2>
              <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                <div className="rounded-lg bg-blue-50 p-4">
                  <div className="text-3xl font-bold text-blue-600">
                    {results.summary.totalTests}
                  </div>
                  <div className="text-sm text-gray-600">Tests</div>
                </div>
                <div className="rounded-lg bg-green-50 p-4">
                  <div className="text-3xl font-bold text-green-600">
                    {results.summary.passed}
                  </div>
                  <div className="text-sm text-gray-600">Passed</div>
                </div>
                <div className="rounded-lg bg-red-50 p-4">
                  <div className="text-3xl font-bold text-red-600">
                    {results.summary.failed}
                  </div>
                  <div className="text-sm text-gray-600">Failed</div>
                </div>
                <div className="rounded-lg bg-purple-50 p-4">
                  <div className="text-3xl font-bold text-purple-600">
                    {results.summary.executionTimeMs}ms
                  </div>
                  <div className="text-sm text-gray-600">Time</div>
                </div>
              </div>
            </div>

            {/* Analysis */}
            {results.analysis.length > 0 && (
              <div className="mb-6 rounded-lg border-l-4 border-yellow-500 bg-yellow-50 p-6">
                <h3 className="mb-3 text-xl font-bold text-yellow-900">
                  🔎 Analysis
                </h3>
                <ul className="space-y-2">
                  {results.analysis.map((item, idx) => (
                    <li key={idx} className="text-sm font-medium text-yellow-800">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Recommendation */}
            <div className="mb-6 rounded-lg border-l-4 border-indigo-500 bg-indigo-50 p-6">
              <h3 className="mb-2 text-xl font-bold text-indigo-900">
                💡 Recommendation
              </h3>
              <p className="text-indigo-800">{results.recommendation}</p>
            </div>

            {/* Test Results */}
            <div className="rounded-lg bg-white p-6 shadow-lg">
              <h2 className="mb-4 text-2xl font-bold">🧪 Tests</h2>
              <div className="space-y-4">
                {results.results.map((test, idx) => (
                  <details
                    key={idx}
                    className={`overflow-hidden rounded-lg border ${
                      test.success ? 'border-green-200' : 'border-red-200'
                    }`}
                  >
                    <summary className="cursor-pointer bg-gray-50 p-4 transition-colors hover:bg-gray-100">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className="text-2xl">
                            {test.success ? '✅' : '❌'}
                          </span>
                          <span className="font-semibold">{test.test}</span>
                        </div>
                        {test.status && (
                          <span
                            className={`rounded-full px-3 py-1 text-sm font-medium ${
                              test.status === 200
                                ? 'bg-green-100 text-green-800'
                                : 'bg-red-100 text-red-800'
                            }`}
                          >
                            {test.status}
                          </span>
                        )}
                      </div>
                    </summary>
                    <div className="border-t bg-white p-4">
                      {test.error && (
                        <div className="mb-3">
                          <div className="mb-1 text-sm font-semibold text-red-700">
                            Error:
                          </div>
                          <div className="rounded bg-red-50 p-2 font-mono text-sm text-red-600">
                            {test.error}
                          </div>
                        </div>
                      )}
                      {test.details && (
                        <div>
                          <div className="mb-1 text-sm font-semibold text-gray-700">
                            Details:
                          </div>
                          <pre className="overflow-x-auto rounded bg-gray-50 p-3 text-xs">
                            {JSON.stringify(test.details, null, 2)}
                          </pre>
                        </div>
                      )}
                    </div>
                  </details>
                ))}
              </div>
            </div>

            {/* Raw JSON */}
            <details className="mt-6 rounded-lg bg-white shadow-lg">
              <summary className="cursor-pointer bg-gray-50 p-4 font-semibold hover:bg-gray-100">
                📄 Raw JSON
              </summary>
              <div className="border-t p-4">
                <pre className="overflow-x-auto rounded bg-gray-50 p-4 text-xs">
                  {JSON.stringify(results, null, 2)}
                </pre>
              </div>
            </details>
          </>
        )}

        {/* Instructions */}
        {!results && !loading && (
          <div className="rounded-lg bg-white p-6 shadow-lg">
            <h2 className="mb-4 text-xl font-bold">📋 What This Does</h2>
            <ul className="space-y-2 text-gray-700">
              <li>✓ Detects server IP address</li>
              <li>✓ Tests NESCO homepage</li>
              <li>✓ Tests panel endpoint</li>
              <li>✓ Tests with browser headers</li>
              <li>✓ Tests with cookies</li>
              <li>✓ Checks DNS</li>
              <li>✓ Detects Cloudflare</li>
            </ul>
            <div className="mt-6 rounded-lg bg-blue-50 p-4">
              <p className="text-sm text-blue-800">
                <strong>💡 Tip:</strong> Run on localhost and Vercel to compare
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
