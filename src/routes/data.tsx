import { createFileRoute } from "@tanstack/react-router";
import { DataPage } from "@/components/pages/DataPage";

export const Route = createFileRoute("/data")({
  head: () => ({ meta: [{ title: "Data · CartLens" }, { name: "description", content: "CartLens data analytics" }] }),
  component: DataPage,
});
