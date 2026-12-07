import type { CaseStudy } from "../types"

const IMG = "/images/projects/turing/topgreen"

export const topgreen: CaseStudy = {
  metaTitle: "TOPGreen case study: crew planning software for commercial landscaping",
  client: "Turing",
  name: "TOPGreen",
  intro:
    "TOPGreen is crew planning software for commercial landscaping companies, built by Turing. It measures a property, assigns mowing, edging and other services to crew members and equipment, and produces a timed plan for each visit.",
  accent: "#A6EC3F",
  onAccent: "dark",
  stats: [
    { value: "12", label: "landscaping companies shown running the planner on TOP Green's site" },
    { value: "57 min", label: "of crew capacity found per visit in TOP Green's sample plan" },
    { value: "1 route", label: "taken off the schedule at one customer, by TOP Green's account" },
  ],
  deck: [
    {
      src: `${IMG}/map-view.jpg`,
      alt: "TOPGreen map view of properties across the south-eastern United States",
    },
    {
      src: `${IMG}/plan-viewer.jpg`,
      alt: "TOPGreen plan viewer with crew breakdown, colour-coded map and timeline",
    },
    {
      src: `${IMG}/plan-editor.jpg`,
      alt: "TOPGreen plan editor with service areas drawn on a property",
    },
  ],
  challenges: {
    heading: "Design challenges and solutions",
    items: [
      {
        title: "Showing where the work happens and how long it takes",
        problem:
          "A landscaping plan has to show the areas each service covers and the time each crew member spends. A map or a schedule alone gives only half of that.",
        solution:
          "The plan viewer combines a colour-coded map, an ordered task list for each crew member and a timeline, with production time and walking time reported separately.",
        shot: {
          src: `${IMG}/plan-viewer.jpg`,
          alt: "Close-up of the TOPGreen plan viewer with the crew breakdown, coloured map and timeline",
          focus: "10% 80%",
          zoom: 1.12,
        },
      },
      {
        title: "Map editing tools for branch and production managers",
        problem:
          "The people who plan landscaping work are branch and production managers, not mapping specialists, and they need to build a plan quickly.",
        solution:
          "Areas are selected with cursor, area, lasso and pen tools, similar to a drawing application. Services are organised in a tree, and each area is assigned a service and equipment from a side panel.",
        shot: {
          src: `${IMG}/plan-editor.jpg`,
          alt: "Close-up of the TOPGreen plan editor with service areas drawn on a property and the selection toolbar",
          focus: "20% 100%",
          zoom: 1.12,
        },
      },
      {
        title: "Managing plans across a portfolio of properties",
        problem: "A branch maintains many properties, each with several plans at different stages.",
        solution:
          "The home screen lists properties, their plans and plan details in three columns, with status and measured turf, edging and sidewalk quantities on each property card. Auto Plan generates a first draft.",
        shot: {
          src: `${IMG}/home.jpg`,
          alt: "Close-up of the TOPGreen home screen with property cards, plans and the Auto Plan button",
          focus: "22% 45%",
          zoom: 1.4,
        },
      },
    ],
  },
  outcomes: [
    "Everything engineering needed to build the planner, in one file: home, the plan editor, setup and bulk upload, and the plan viewer.",
    "Fay-Ark Lawn Co. took a route off its schedule and never had to buy another truck, by TOP Green's account.",
    "TOP Green markets the product today as CrewPlanner, with a planning assistant in beta.",
  ],
  link: { href: "https://topgreen.ai/", label: "Visit TOP Green" },
}
