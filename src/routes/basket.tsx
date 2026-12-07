import { createFileRoute } from "@tanstack/react-router";
import { BasketPage } from "@/components/pages/BasketPage";

export const Route = createFileRoute("/basket")({
  head: () => ({ meta: [{ title: "Basket · RetailIQ" }, { name: "description", content: "RetailIQ basket analytics" }] }),
  component: BasketPage,
});
