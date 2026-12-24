/**
 * POST /api/push/process-jobs
 *
 * Cron-triggered push delivery worker endpoint.
 * Claims and processes pending push_delivery_jobs using a lease-based outbox.
 *
 * Security:
 *  - Requires a shared secret (PUSH_WORKER_SECRET) in the Authorization header.
 *  - Never exposes subscription endpoints, p256dh, or auth values in responses.
 *  - Returns only safe, aggregated statistics.
 *
 * Caller: Vercel Cron (vercel.json), which adds Authorization: Bearer <CRON_SECRET>
 * on Vercel, or your own scheduler calling with Authorization: Bearer <PUSH_WORKER_SECRET>.
 *
 * Environment variables required in production:
 *  - PUSH_WORKER_SECRET   — shared secret authorizing this endpoint
 *  - NEXT_PUBLIC_VAPID_PUBLIC_KEY — VAPID public key
 *  - VAPID_PRIVATE_KEY    — VAPID private key (server-only)
 *  - VAPID_SUBJECT        — Contact URI (mailto: or https://)
 */

import { type NextRequest, NextResponse } from "next/server";
import { runPushDeliveryWorker } from "@/lib/push/dispatch";

export const maxDuration = 60; // Vercel Functions: max execution time in seconds
export const dynamic = "force-dynamic";

function getWorkerSecrets(): string[] {
  // Accept either secret: Vercel Cron sends CRON_SECRET; other schedulers may send PUSH_WORKER_SECRET.
  return [process.env.PUSH_WORKER_SECRET?.trim(), process.env.CRON_SECRET?.trim()].filter(
    (value): value is string => Boolean(value),
  );
}

function constantTimeEquals(token: string, secret: string): boolean {
  if (token.length !== secret.length) return false;
  let mismatch = 0;
  for (let i = 0; i < token.length; i++) {
    mismatch |= token.charCodeAt(i) ^ secret.charCodeAt(i);
  }
  return mismatch === 0;
}

function verifyWorkerAuthorization(request: NextRequest): boolean {
  const secrets = getWorkerSecrets();
  if (secrets.length === 0) {
    // If no secret is configured, refuse all requests.
    // This is fail-closed: an unprotected worker endpoint is a security risk.
    console.error("[push-worker] PUSH_WORKER_SECRET / CRON_SECRET is not configured. Refusing request.");
    return false;
  }

  const authHeader = request.headers.get("authorization") ?? "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : null;
  if (!token) return false;

  // Constant-time comparison against each configured secret.
  let ok = false;
  for (const secret of secrets) ok = constantTimeEquals(token, secret) || ok;
  return ok;
}

async function handleWorkerRequest(request: NextRequest): Promise<NextResponse> {
  if (!verifyWorkerAuthorization(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const result = await runPushDeliveryWorker();

    return NextResponse.json({
      ok: true,
      pushConfigured: result.pushConfigured,
      jobsProcessed: result.jobsProcessed,
      summary: result.details.map((d) => ({
        jobId: d.jobId,
        announcementId: d.announcementId,
        attempted: d.attempted,
        succeeded: d.succeeded,
        failed: d.failed,
        expired: d.expired,
      })),
    });
  } catch (error) {
    const safeMessage = error instanceof Error ? error.message : "Worker run failed";
    console.error("[push-worker] Unhandled error during worker run:", safeMessage);
    return NextResponse.json({ ok: false, error: "Worker run failed" }, { status: 500 });
  }
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  return handleWorkerRequest(request);
}

// Vercel Cron calls the path with GET and an Authorization: Bearer <CRON_SECRET> header.
export async function GET(request: NextRequest): Promise<NextResponse> {
  return handleWorkerRequest(request);
}
