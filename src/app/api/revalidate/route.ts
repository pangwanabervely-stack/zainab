import { revalidateTag } from "next/cache";

// Refresh stories from Blogspot right now: POST /api/revalidate?secret=…  (also GET, so a simple webhook/ping works)
async function handle(req: Request) {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret || new URL(req.url).searchParams.get("secret") !== secret) return new Response("Unauthorized", { status: 401 });
  revalidateTag("posts", "max");
  return Response.json({ revalidated: true, at: new Date().toISOString() });
}
export { handle as GET, handle as POST };
