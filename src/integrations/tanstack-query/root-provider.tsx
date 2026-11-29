import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { useState } from 'react'

/**
 * Client-side singleton QueryClient
 * On the server a new instance is created per request; on the client it's reused.
 */
let clientQueryClient: QueryClient | undefined

function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60 * 1000, // 1 minute
      },
    },
  })
}

export function getContext() {
  if (typeof window === 'undefined') {
    // Server: always a fresh client so requests don't share state
    return { queryClient: makeQueryClient() }
  }
  // Client: reuse singleton to preserve cache across renders
  if (!clientQueryClient) clientQueryClient = makeQueryClient()
  return { queryClient: clientQueryClient }
}

/**
 * Provider that wraps the app with a stable QueryClient
 */
export default function TanstackQueryProvider({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => getContext().queryClient)
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
}
