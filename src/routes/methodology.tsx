import { createFileRoute } from "@tanstack/react-router";
import { MethodologyPage } from "@/components/pages/MethodologyPage";

export const Route = createFileRoute("/methodology")({
  head: () => ({ meta: [{ title: "Methodology · CartLens" }, { name: "description", content: "CartLens methodology analytics" }] }),
  component: MethodologyPage,
});
