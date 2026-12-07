import type { CaseStudy } from "../types"

const IMG = "/images/projects/merkle/compass"

export const compass: CaseStudy = {
  metaTitle: "Compass case study: crypto transaction monitoring and AML compliance platform",
  client: "Merkle Science",
  name: "Compass",
  intro:
    "Compass is Merkle Science's crypto transaction monitoring platform. Exchanges, financial institutions and government agencies use it to screen wallets and transactions for money laundering risk and meet AML requirements. We have designed it since 2021, from unified search and case management through enterprise scale for Crypto.com to alert workflows and AI assistance.",
  accent: "#2459F5",
  onAccent: "light",
  stats: [
    { value: "70+", label: "companies trust Merkle Science, by its own count" },
    { value: "300M+", label: "crypto wallets tagged, as reported by Merkle Science" },
    { value: "96%", label: "of crypto market cap covered, as reported by Merkle Science" },
  ],
  deck: [
    {
      src: `${IMG}/dashboard.jpg`,
      alt: "Compass dashboard showing addresses and transactions screened and case performance",
    },
    {
      src: `${IMG}/customer-page.jpg`,
      alt: "Compass customer page with alerts, transactions, addresses and associated cases",
    },
    {
      src: `${IMG}/alert-ai-summary.jpg`,
      alt: "Compass alert with an AI-written summary",
    },
  ],
  challenges: {
    heading: "How Compass evolved from 2021 to 2026",
    intro:
      "The design work on Compass falls into four stages: unified search with customers and cases, scaling for Crypto.com and enterprise customers, a detailed alert workflow, and AI assistance.",
    stages: [
      "Unified search, customers and cases",
      "Crypto.com scale and enterprise readiness",
      "Alert workflow in depth",
      "AI assistance",
    ],
    items: [
      {
        title: "Unified search, with records consolidated under customers and cases",
        problem:
          "Screening produces many separate records. One customer can hold many addresses, each with its own transactions and alerts, and an analyst had no single place to see that customer's risk or to find a record quickly.",
        solution:
          "One search bar finds any address, transaction, customer or case. A customer page brings together that customer's alerts, recorded transactions and addresses, and related records are grouped into cases for investigation.",
        shot: {
          src: `${IMG}/customer-page.jpg`,
          alt: "Close-up of a Compass customer page with the unified search bar and tabs for customer alerts, recorded transactions, customer addresses and associated cases",
          focus: "0% 0%",
          zoom: 1.15,
        },
      },
      {
        title: "Scaling for Crypto.com and preparing Compass for enterprise customers",
        problem:
          "A large exchange runs compliance across several teams and regions, at far higher screening volumes than a single team produces. Compass had to support that structure and that volume.",
        solution:
          "Workspaces separate teams by region, and analysts can see work assigned to them in other workspaces. Organisation settings manage members as admins, supervisors and agents, with audit logs. Risk policies and rules can be set globally, and alerts are marked stale when the policy, rule or attribution behind them changes.",
        shot: {
          src: `${IMG}/workspaces.jpg`,
          alt: "Close-up of the Compass dashboard with the workspace menu open, listing workspaces for Paris, New York, Singapore and Delhi",
          focus: "100% 0%",
          zoom: 1.25,
        },
      },
      {
        title: "A detailed alert workflow, from trigger to resolution",
        problem:
          "Alerts are the core of a compliance analyst's work. A risk level alone does not tell the analyst what happened, and every decision to resolve or escalate an alert has to be justified.",
        solution:
          "Each alert states what triggered it in plain sentences, followed by the policy and rule definition behind it. Repeat instances, history from earlier review cycles and comments open in place, and the alert can be flagged or resolved from the same page.",
        shot: {
          src: `${IMG}/alert-detail.jpg`,
          alt: "Close-up of a Compass alert showing the trigger conditions as sentences, the policy definition and the rule definition",
          focus: "100% 0%",
          zoom: 1.15,
        },
      },
      {
        title: "AI assistance across compliance workflows",
        problem:
          "Compass now holds a large amount of data on every address, transaction, alert and case. Finding the detail that matters, and writing it up, takes analysts time.",
        solution:
          "Ask AI is available across the product. It has its own landing page for open questions, suggests questions and generates summaries on address pages, finds recent alerts and similar addresses, and writes a plain-language summary at the top of each alert.",
        shot: {
          src: `${IMG}/ask-ai.jpg`,
          alt: "Close-up of Ask AI on a Compass address page with suggested questions and quick actions",
          focus: "75% 16%",
          zoom: 1.15,
        },
      },
    ],
  },
  outcomes: [
    "Product design across Compass from 2021 to 2026: unified search, customers and cases, dashboard and reports, alerts, risk policies, custom lists, OSINT, private chain screening and Ask AI.",
    "Compass was scaled to enterprise grade for Crypto.com, with workspaces, organisation roles and teams, global risk policies and a dashboard built for high screening volumes.",
    "Merkle Science reports over 3 million assets screened per month and 600 exchanges monitored.",
  ],
  link: {
    href: "https://www.merklescience.com/platform/transaction-wallet-monitoring",
    label: "Explore Compass",
  },
  moreScreens: [
    {
      src: `${IMG}/search-results.jpg`,
      alt: "Compass search results grouped into full coverage and sanction screening only",
      caption:
        "Unified search results: one query returns matching addresses, including those held under a customer or a case.",
    },
    {
      src: `${IMG}/org-members.jpg`,
      alt: "Compass organisation members page listing roles and teams by workspace",
      caption: "Organisation members: each person has a role and a team per workspace, with audit logs.",
    },
    {
      src: `${IMG}/rule-builder.jpg`,
      alt: "Compass rule builder with a condition written as a sentence of dropdowns",
      caption:
        "The rule builder: compliance teams write risk rules as sentences with dropdowns for behaviour, amount and time window.",
    },
    {
      src: `${IMG}/osint.jpg`,
      alt: "OSINT tab on a Compass address page listing sources, evidence links and dates",
      caption:
        "Open-source intelligence (OSINT) on an address page: each external source with its evidence link and date.",
    },
  ],
}
