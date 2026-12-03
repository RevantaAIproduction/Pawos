import { rejectCrossOrigin, requireAccount } from "../../../../lib/account/api";
import { WebChatError, sendMessage } from "../../../../lib/webChat/webChat";

/** NDJSON transport for a single claimed Web chat request. The final event is sent only after the exchange is persisted. */
export async function POST(request: Request) {
  const crossOrigin = rejectCrossOrigin(request);
  if (crossOrigin) return crossOrigin;
  const guard = await requireAccount();
  if (!guard.ok) return guard.response;
  const body = await request.json().catch(() => null) as Record<string, unknown> | null;
  const encoder = new TextEncoder();
  const abort = new AbortController();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (event: unknown) => controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
      try {
        const result = await sendMessage(guard.account, { chatId: body?.chatId, content: body?.content, requestId: body?.requestId, attachment: body?.attachment, imageId: body?.imageId, mode: body?.mode, recoverOnly: body?.recoverOnly, signal: abort.signal, onChunk: (text) => send({ type: "chunk", text }) });
        send({ type: "complete", ok: true, ...result });
      } catch (error) {
        if (error instanceof WebChatError) send({ type: "error", code: error.code, message: error.message, status: error.status });
        else send({ type: "error", code: "failed", message: "Something went wrong. Please try again.", status: 500 });
      } finally { controller.close(); }
    },
    cancel() { abort.abort(); },
  });
  return new Response(stream, { headers: { "Content-Type": "application/x-ndjson", "Cache-Control": "no-cache, no-transform", "X-Accel-Buffering": "no" } });
}
