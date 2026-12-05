import { createFileRoute } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/api/fx-refresh")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const secret = process.env["CRON_SECRET"];
        if (secret && request.headers.get("authorization") !== `Bearer ${secret}`) {
          return Response.json({ ok: false, error: "Unauthorized" }, { status: 401 });
        }

        const { data, error } = await supabase.functions.invoke("fx-rates", {
          body: { action: "refresh" },
        });

        if (error) {
          return Response.json({ ok: false, error: "fx-refresh-failed" }, { status: 502 });
        }

        return Response.json(data ?? { ok: true });
      },
    },
  },
});
