import { createFileRoute } from "@tanstack/react-router";
import { SegmentsPage } from "@/components/pages/SegmentsPage";

export const Route = createFileRoute("/segments")({
  head: () => ({ meta: [{ title: "Segments · CartLens" }, { name: "description", content: "CartLens segments analytics" }] }),
  component: SegmentsPage,
});
