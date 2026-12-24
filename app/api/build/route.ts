// The commit this deployment was built from. The app compares it with the one it loaded with,
// so a phone that has kept the site open for hours picks up new lesson code.
export const dynamic = "force-dynamic";

export function GET() {
  return Response.json({ id: process.env.VERCEL_GIT_COMMIT_SHA ?? "dev" }, { headers: { "Cache-Control": "no-store" } });
}
