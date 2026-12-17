import { createFileRoute } from "@tanstack/react-router";
import { handlePresaleSignup } from "@/lib/presale-queue";

async function handle({ request }: { request: Request }) {
  const { presaleQueueDeps } = await import("@/lib/presale-queue.server");
  return handlePresaleSignup(request, presaleQueueDeps);
}

export const Route = createFileRoute("/api/presale-queue")({
  server: {
    handlers: {
      OPTIONS: handle,
      POST: handle,
    },
  },
});
