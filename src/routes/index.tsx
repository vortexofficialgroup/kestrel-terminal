import { createFileRoute, redirect } from "@tanstack/react-router";

// The product opens straight into the working research view.
export const Route = createFileRoute("/")({
  beforeLoad: () => {
    throw redirect({ to: "/sandbox", replace: true });
  },
});
