import { createFileRoute } from "@tanstack/react-router";
import { SegmentsPage } from "@/components/pages/SegmentsPage";

export const Route = createFileRoute("/segments")({
  head: () => ({ meta: [{ title: "Segments · RetailIQ" }, { name: "description", content: "RetailIQ segments analytics" }] }),
  component: SegmentsPage,
});
