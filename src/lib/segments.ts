// A simple marketing action for each segment name.
const ACTIONS: Record<string, string> = {
  Champions: "Reward loyalty, give early access, upsell premium products.",
  Loyal: "Keep them engaged with loyalty points and cross-sell offers.",
  Potential: "Encourage a repeat purchase with a small discount.",
  "Needs Attention": "Send reminders and personalised offers before they leave.",
  "At Risk": "Run a win-back campaign with a limited-time offer.",
  Hibernating: "Send a low-cost re-engagement email.",
  Lost: "Use cheap win-back emails only. Don't spend heavily here.",
  Dormant: "Low-cost reminder campaign.",
};

export const actionFor = (segment: string) => ACTIONS[segment] ?? "Monitor this group and test targeted offers.";