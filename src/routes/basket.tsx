import { createFileRoute } from "@tanstack/react-router";
import { BasketPage } from "@/components/pages/BasketPage";

export const Route = createFileRoute("/basket")({
  head: () => ({ meta: [{ title: "Basket · CartLens" }, { name: "description", content: "CartLens basket analytics" }] }),
  component: BasketPage,
});
