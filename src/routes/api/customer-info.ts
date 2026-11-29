/**
 * API Route: /api/customer-info
 * Handled via createServerFn — this file kept for route registration only.
 * Actual handler: src/features/nesco/functions/customer.functions.ts
 */

import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/api/customer-info')({})
