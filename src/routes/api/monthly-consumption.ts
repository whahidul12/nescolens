/**
 * API Route: /api/monthly-consumption
 * Handled via createServerFn — this file kept for route registration only.
 * Actual handler: src/features/nesco/functions/consumption.functions.ts
 */

import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/api/monthly-consumption')({})
