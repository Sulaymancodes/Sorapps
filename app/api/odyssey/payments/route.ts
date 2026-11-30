import { NextRequest, NextResponse } from 'next/server'
import { timingSafeEqual } from 'crypto'
import { listOdysseyPayments, parseOdysseyWindow } from '@/lib/services/odyssey-api'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Authorization, Content-Type',
}

function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: CORS_HEADERS })
}

function bearerToken(req: NextRequest) {
  const header = req.headers.get('authorization') || ''
  const match = header.match(/^Bearer\s+(.+)$/i)
  return (match?.[1] || req.nextUrl.searchParams.get('apiKey') || '').trim()
}

function tokensMatch(provided: string, expected: string) {
  const a = Buffer.from(provided)
  const b = Buffer.from(expected)
  if (a.length !== b.length) return false
  return timingSafeEqual(a, b)
}

function authorize(req: NextRequest) {
  const expected = process.env.ODYSSEY_API_KEY?.trim()
  if (!expected) return { ok: false as const, missing: true }
  const provided = bearerToken(req)
  if (!provided || !tokensMatch(provided, expected)) {
    return { ok: false as const, missing: false }
  }
  return { ok: true as const }
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS })
}

export async function GET(req: NextRequest) {
  const auth = authorize(req)
  if (!auth.ok) {
    return json(
      {
        payments: [],
        errors: auth.missing
          ? 'ODYSSEY_API_KEY is not configured'
          : 'Unauthorized',
      },
      auth.missing ? 503 : 401
    )
  }

  try {
    const { searchParams } = req.nextUrl
    const { from, to } = parseOdysseyWindow(searchParams.get('FROM'), searchParams.get('TO'))
    const offset = Number(searchParams.get('offset') || 0)
    const pageLimitRaw = searchParams.get('pageLimit')
    const pageLimit = pageLimitRaw ? Number(pageLimitRaw) : 200

    const result = await listOdysseyPayments({
      from,
      to,
      offset: Number.isFinite(offset) ? offset : 0,
      pageLimit: Number.isFinite(pageLimit) ? pageLimit : 200,
    })

    return json({
      payments: result.payments,
      errors: '',
      offset: result.offset,
      pageLimit: result.pageLimit,
      total: result.total,
    })
  } catch (error) {
    return json(
      {
        payments: [],
        errors: error instanceof Error ? error.message : 'Failed to load payments',
      },
      500
    )
  }
}
