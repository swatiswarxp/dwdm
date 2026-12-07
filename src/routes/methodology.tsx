import { createFileRoute } from "@tanstack/react-router";
import { MethodologyPage } from "@/components/pages/MethodologyPage";

export const Route = createFileRoute("/methodology")({
  head: () => ({ meta: [{ title: "Methodology · RetailIQ" }, { name: "description", content: "RetailIQ methodology analytics" }] }),
  component: MethodologyPage,
});
