import type { CaseStudy } from "../types"

const IMG = "/images/projects/merkle/tracker"

export const tracker: CaseStudy = {
  metaTitle: "Tracker case study: blockchain investigation and crypto forensics tool",
  client: "Merkle Science",
  name: "Tracker",
  intro:
    "Tracker is Merkle Science's blockchain investigation and crypto forensics tool. Investigators and law enforcement agencies use it to trace stolen or illicit funds across wallets, exchanges and blockchains on a visual graph.",
  accent: "#6B4BFF",
  onAccent: "light",
  stats: [
    { value: "10,000+", label: "assets traceable across chains, as reported by Merkle Science" },
    { value: "200", label: "bridges covered for cross-chain tracing" },
    { value: "600", label: "exchanges monitored, as reported by Merkle Science" },
  ],
  deck: [
    {
      src: `${IMG}/canvas.jpg`,
      alt: "Tracker investigation canvas with address clusters and an exposure detail pane",
    },
    {
      src: `${IMG}/cross-chain-landing.jpg`,
      alt: "Tracker Cross Chain landing page for decoding bridged transactions",
    },
    {
      src: `${IMG}/geo-landing.jpg`,
      alt: "Tracker Geo landing page with a wallet and IP address search over a globe",
    },
  ],
  challenges: {
    heading: "Design challenges and solutions",
    items: [
      {
        title: "Keeping a transaction graph readable as a case grows",
        problem:
          "Each step in a trace adds more wallets, and a single exchange can control a very large number of them. A basic node-and-line graph becomes unreadable within a few hops.",
        solution:
          "Addresses, clusters and named entities each have a distinct shape. Clusters contain their member wallets, every link shows its value in US dollars, and nodes can be hidden without being deleted.",
        shot: {
          src: `${IMG}/canvas.jpg`,
          alt: "Close-up of the Tracker canvas showing clusters drawn as dashed circles containing addresses",
          focus: "18% 62%",
          zoom: 1.6,
        },
      },
      {
        title: "Tracing funds across blockchains",
        problem:
          "Illicit funds rarely stay on one blockchain. They pass through bridges and reappear on another chain as a separate transaction, which breaks a single-chain trace.",
        solution:
          "Cross-chain investigation is built into the whole product. A Cross Chain landing page decodes a bridged transaction from its hash, bridges appear as nodes on the graph, the detail pane pairs the source and destination transactions, and any entity can be viewed chain by chain.",
        shot: {
          src: `${IMG}/cross-chain-transaction.jpg`,
          alt: "Close-up of a Tracker cross-chain transaction showing source and destination transactions on two chains",
          focus: "100% 100%",
          zoom: 1.12,
        },
      },
      {
        title: "Auto-investigate for multi-hop traces",
        problem:
          "Manual tracing means expanding a wallet, choosing the relevant output and repeating the step, often over dozens of hops.",
        solution:
          "Auto-investigate follows the funds hop by hop and lays out the path in a line, labelling each step with the amount and its share. The investigator chooses where to stop or continue.",
        shot: {
          src: `${IMG}/auto-investigate.jpg`,
          alt: "Close-up of a Tracker auto-investigated trail with amounts and percentages on each hop",
          focus: "42% 54%",
          zoom: 1.7,
        },
      },
      {
        title: "Annotations and shared boards for case handover",
        problem:
          "Investigations are handed over, combined with other cases and presented to people who do not use the tool.",
        solution:
          "Investigators add notes, shapes, links and symbols to the canvas. Boards can be saved, shared, exported and merged with another investigator's board.",
        shot: {
          src: `${IMG}/annotations.jpg`,
          alt: "Close-up of a Tracker board with a text annotation attached to a node and the annotation toolbar",
          focus: "70% 70%",
          zoom: 1.12,
        },
      },
    ],
  },
  outcomes: [
    "A redesigned investigation canvas: node types, toolbar, legend, detail panes and an entity repository.",
    "New investigation features: auto-investigate, cross-chain tracing, transaction mode, annotations and chain-peeling detection.",
    "Merkle Science reports cross-chain coverage of 10,000+ assets and 200 bridges for Tracker.",
  ],
  link: {
    href: "https://www.merklescience.com/platform/cryptocrime-investigation",
    label: "View Tracker",
  },
  moreScreens: [
    {
      src: `${IMG}/cross-chain-landing.jpg`,
      alt: "Tracker Cross Chain landing page with a search field and a grid of bridge protocols",
      caption: "The Cross Chain landing page: paste a bridged transaction to decode it, or start from a protocol.",
    },
    {
      src: `${IMG}/geo-landing.jpg`,
      alt: "Tracker Geo landing page with a search field over a globe",
      caption:
        "The Geo landing page: search a wallet or an IP address, with activity by country shown on a globe.",
    },
  ],
}
