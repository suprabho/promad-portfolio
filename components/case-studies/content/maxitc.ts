import type { CaseStudy } from "../types"

const IMG = "/images/projects/clear/maxitc"

export const maxitc: CaseStudy = {
  metaTitle: "MaxITC case study: GST input tax credit reconciliation platform",
  client: "ClearTax",
  name: "MaxITC",
  intro:
    "MaxITC is ClearTax's input tax credit (ITC) reconciliation platform for GST. Finance teams use it to match GSTR-2A against their purchase register, claim the credit they are owed and recover the rest from vendors.",
  accent: "#FFB224",
  onAccent: "dark",
  stats: [
    { value: "₹9,000 Cr+", label: "of tax credit unblocked, as reported by ClearTax" },
    { value: "3,000+", label: "businesses ClearTax says it has unblocked credit for" },
    { value: "7%", label: "profit growth ClearTax says its customers see" },
  ],
  deck: [
    {
      src: `${IMG}/vendor-view.jpg`,
      alt: "MaxITC vendor view with tax difference and matching status by supplier",
    },
    {
      src: `${IMG}/document-details.jpg`,
      alt: "MaxITC document details table comparing GSTR-2A and purchase register values",
    },
    {
      src: `${IMG}/reconciliation-summary.jpg`,
      alt: "MaxITC reconciliation summary grouped by match type",
    },
  ],
  challenges: {
    heading: "Design challenges and solutions",
    items: [
      {
        title: "AI-based, PAN-level matching of GST data with the purchase register",
        problem:
          "Each invoice is recorded twice: in the company's purchase register and in the government's GSTR-2A. Unclaimed credit sits wherever the two records differ, across millions of rows.",
        solution:
          "MaxITC matches the two records automatically with AI-based, configurable PAN-level matching, and can run reconciliations on a schedule synced with the ERP. Every table then shows both values side by side, with a colour-coded match status on each row.",
        shot: {
          src: `${IMG}/document-details.jpg`,
          alt: "Close-up of the MaxITC document table with paired 2A and PR columns and match status chips",
          focus: "18% 55%",
          zoom: 1.35,
        },
      },
      {
        title: "A separate starting point for tax and accounts payable teams",
        problem:
          "Indirect tax teams need to claim credit. Accounts payable teams need to know which vendors to pay. A single reconciliation table does not tell either team what to do first.",
        solution:
          "Each team gets its own launchpad showing the reconciliation summary, the amount of ITC still to claim and three recommended next steps.",
        shot: {
          src: `${IMG}/launchpad.jpg`,
          alt: "Close-up of the MaxITC launchpad with the reconciliation summary bar and recommendation cards",
          focus: "0% 45%",
          zoom: 1.12,
        },
      },
      {
        title: "Recovering blocked credit from vendors",
        problem:
          "A missing or mismatched invoice becomes claimable only after the vendor corrects their GST filing.",
        solution:
          "The product recommends which vendor payments to hold, in full or for the GST amount only, and sends the vendor a reconciliation report by email from the same screen.",
        shot: {
          src: `${IMG}/payment-actions.jpg`,
          alt: "Close-up of the payment action summary showing recommended holds by match type",
          focus: "8% 60%",
          zoom: 1.12,
        },
      },
    ],
  },
  outcomes: [
    "One product covers the full ITC workflow: data import, reconciliation, claims, payment holds and vendor follow-up.",
    "ClearTax positions MaxITC as India's first end-to-end solution for maximising input tax credit.",
    "Later versions added a second data ingestion flow and a redesigned launchpad.",
  ],
  link: { href: "https://cleartax.in/s/max-itc", label: "Learn about Max ITC" },
  moreScreens: [
    {
      src: `${IMG}/reconciliation-summary.jpg`,
      alt: "Reconciliation summary table grouped by match type",
      caption:
        "Reconciliation summary. Suggested matches are flagged as credit unlocked by AI-based reconciliation.",
    },
    {
      src: `${IMG}/vendor-email.jpg`,
      alt: "Send email screen with an attached report and a templated message",
      caption:
        "Vendor follow-up email, with the filtered report attached and the vendor's details filled in automatically.",
    },
  ],
}
