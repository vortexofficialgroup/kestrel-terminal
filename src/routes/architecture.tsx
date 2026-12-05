import { createFileRoute, Navigate } from "@tanstack/react-router";

export const Route = createFileRoute("/architecture")({
  component: () => <Navigate to="/agents" replace />,
});
