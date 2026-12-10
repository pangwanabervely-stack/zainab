import { buildLlms, llmsHeaders } from "@/lib/llms";

export async function GET() {
  return new Response(await buildLlms(false), { headers: llmsHeaders });
}
