import { createFileRoute } from "@tanstack/react-router";
import { OverviewPage } from "@/components/pages/OverviewPage";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "CartLens · Retail analytics" }, { name: "description", content: "Customer segmentation and market basket analytics." }] }),
  component: OverviewPage,
});
