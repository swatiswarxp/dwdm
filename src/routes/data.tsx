import { createFileRoute } from "@tanstack/react-router";
import { DataPage } from "@/components/pages/DataPage";

export const Route = createFileRoute("/data")({
  head: () => ({ meta: [{ title: "Data · RetailIQ" }, { name: "description", content: "RetailIQ data analytics" }] }),
  component: DataPage,
});
