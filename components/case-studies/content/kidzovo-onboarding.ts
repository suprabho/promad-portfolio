import type { EvolutionScreen, EvolutionStudy } from "../evolution-types"

const IMG = "/images/projects/kidzovo/onboarding"

const phone = (file: string, caption: string, alt: string): EvolutionScreen => ({
  src: `${IMG}/${file}.webp`,
  caption,
  alt,
  width: 856,
  height: 1852,
})

const sideways = (file: string, caption: string, alt: string): EvolutionScreen => ({
  ...phone(file, caption, alt),
  width: 1852,
  height: 856,
})

const SIGN_IN = "Sign in"

export const kidzovoOnboarding: EvolutionStudy = {
  metaTitle: "Kidzovo onboarding case study: how signing up changed from 2022 to 2026",
  client: "Kidzovo",
  name: "Onboarding",
  intro:
    "Kidzovo is a video app for young children in which Ovo, an owl, stops the video to ask questions. Before a child can watch, a parent has to set the app up. I was the only designer, and I designed that setup from its first screen in 2022 to its new start in December 2026.",
  accent: "#35CFCD",
  cover: {
    src: "/images/projects/kidzovo/onboarding/cover.jpg",
    alt: "Kidzovo onboarding screens from 2022, 2023, 2024 and 2026 side by side",
  },
  lineup: [
    { src: `${IMG}/2022-12-child.webp`, alt: "Child details form from December 2022", label: "2022" },
    { src: `${IMG}/2023-04-intro.webp`, alt: "Introduction with Ovo from April 2023", label: "2023" },
    { src: `${IMG}/2024-04-interests.webp`, alt: "Interests picker from April 2024", label: "2024" },
    { src: `${IMG}/2026-12-welcome.webp`, alt: "Welcome screen from December 2026", label: "2026" },
  ],
  question: {
    text: "When should the app ask a parent to sign up?",
    context: [
      "Too early, and parents have seen nothing worth signing up for. Too late, and there is no account to save the child’s setup to. Over four years the app tried asking first, asking after a preview, and not asking at all.",
      "The old screens below are not mock-ups. Each was recreated by running that version’s original code.",
    ],
  },
  chapters: [
    {
      period: "2022",
      title: "From one question to a full sign-up",
      paragraphs: [
        "The first onboarding, in August 2022, asked only for the child’s birth year and month. There was no account.",
        "In October, accounts arrived. Parents signed up with an email, typed in a six-digit code, and only then told the app about their child. Three weeks later they could also use Facebook, Google or Apple.",
        "A redesign of the whole app followed at the end of November. By December the child had a name, and a parent could add more than one child.",
      ],
      screens: [
        sideways("2022-08-birth-year", "August: the child’s birth year", "Page asking for the child's year of birth, with party bunting and presents"),
        phone("2022-10-sign-up", "October: email sign-up", "Ovo above a sign-up form asking for an email and password"),
        phone("2022-12-sign-in", "December: four ways in", "Ovo above email, Facebook, Google and Apple buttons"),
        phone("2022-12-child", "December: the child’s details", "Form for the child's name, birth year and birth month, with a button to add another child"),
      ],
    },
    {
      period: "2023",
      title: "An introduction, permissions and one sign-in page",
      paragraphs: [
        "By April 2023, parents met Ovo and a short introduction before the sign-up form. A new page at the end asked for the microphone, language and notifications in one place, and said why the app needs them. Children answer some questions out loud, so the microphone matters.",
        "In September, separate pages for new and returning parents became one. The introduction and the sign-in buttons now shared a single screen.",
      ],
      screens: [
        phone("2023-04-intro", "April: the introduction", "Ovo holding a phone above the line Your kids' playmate, for their digital journey"),
        phone("2023-04-sign-up", "April: the sign-up form", "Form titled Create a new account, for parents"),
        phone("2023-09-sign-in", "September: one page for both", "Introduction with Google, Apple and email buttons on the same screen"),
        phone("2023-09-child", "September: the child’s details", "Create Kids' Profile form with name, birth year and month"),
        phone("2023-09-permissions", "September: permissions, explained", "Preferences page with microphone, language, region and notification settings"),
      ],
    },
    {
      period: "2024",
      title: "Showing the app before asking for an account",
      paragraphs: [
        "In April 2024, onboarding began asking what the child likes. Parents picked subjects, such as maths or science, then interests, such as space or animals. From June these choices were required.",
        "The bigger question was still the account. Using the app without one was added in December 2023, removed in January, added again in August and removed again in October.",
        "In November came a different idea: a sample feed that showed parents what they might hear their child say, and the colouring their child might do, matched to the child’s age and interests. On 25 November a release moved all of this ahead of sign-in. Three days later, the next release put sign-in first again, and it stayed there for two years.",
        "In December, an onboarding video was added that asked for the microphone while it played. It was removed in February 2025.",
      ],
      screens: [
        phone("2024-04-subjects", "April: subjects", "Grid of subjects, each with Ovo dressed for it"),
        phone("2024-04-interests", "April: interests", "Grid of picture cards for interests such as food, toys, shapes and space"),
        phone("2024-11-feed-speech", "November: what you might hear", "Sample recording of a child answering what colour grass is"),
        phone("2024-11-feed-colouring", "November: what they might colour", "Sample colouring page of a dinosaur"),
        phone("2024-11-sign-in", "November: sign-in, after the feed", "Ovo surrounded by subject badges above Google, Apple and email buttons"),
      ],
    },
    {
      period: "2026",
      title: "Try it first, sign in near the end",
      paragraphs: [
        "The December 2026 version starts over. It was sent to the App Store and Google Play on 24 December. It speaks to parents about the time their child already spends on YouTube, and offers videos that stop and ask a question.",
        "There are ten steps, and sign-in is the seventh. Before it, a parent names the child, picks interests, says how much YouTube the child watches, and answers a real question from a video. Then the app proposes a one-week test: does the child ask for it, and does the parent feel good saying yes? Ovo replies along the way.",
      ],
      screens: [
        phone("2026-12-welcome", "Step 1: the promise", "Welcome screen reading Videos that stop and ask your child a question"),
        phone("2026-12-child", "Step 2: the child", "Child's name, birth year and month, with Ovo saying Nice to meet you, Leo"),
        phone("2026-12-interests", "Step 3: interests", "Interests as pills, with dinosaurs and space picked"),
        phone("2026-12-question", "Step 5: a real question", "Paused video with the question How many dinosaurs are these"),
        phone("2026-12-sign-in", "Step 7: sign-in", "Screen titled Save Leo's setup with Google, email and Apple buttons"),
      ],
    },
    {
      period: "Next",
      title: "The same questions, with a new feel",
      paragraphs: [
        "The restyle followed a week later, and was sent to the App Store on 31 December. It keeps the questions and changes how they feel.",
        "Progress looks like a video’s timeline, with a marker for each question. Interests became picture tiles. Ovo’s reply and the main button sit together at the bottom of the screen, and one Ovo moves from screen to screen, listening, celebrating and talking as the parent answers.",
        "The two requests near the end now say what the parent gets. An account is where the child’s answers and artwork are kept, and three awards sit under that reason. The microphone is asked for so the parent can hear what the child says back to Ovo, with an example from the Parent’s Area.",
      ],
      screens: [
        phone("restyle-welcome", "Step 1: the promise", "Restyled welcome screen with Ovo over a video of a yellow bus"),
        phone("restyle-child", "Step 2: the child", "Restyled form with Ovo greeting Leo at the bottom"),
        phone("restyle-interests", "Step 3: interests", "Interests as picture tiles, with dinosaurs and space picked"),
        phone("restyle-question", "Step 5: a real question", "Paused video of two dinosaurs with two large answer cards"),
        phone("restyle-sign-in-awards", "Step 7: sign-in", "Ovo on a hill, then the reason for an account, three award seals, and Google, email and Apple buttons"),
        phone("restyle-permissions", "Step 8: permissions", "Screen titled Hear what Leo says back to Ovo, with microphone and notifications rows and a sample recording and coloring"),
      ],
    },
  ],
  sequences: {
    heading: "Where sign-in sat",
    intro:
      "Two things appear in every version here: Ovo, and the child’s birth year and month. The place of sign-in kept moving.",
    items: [
      { version: "August 2022", steps: ["Child’s age"], note: "No account" },
      { version: "October 2022", steps: [SIGN_IN, "Email code", "Child"], highlight: SIGN_IN },
      { version: "April 2023", steps: ["Introduction", SIGN_IN, "Child", "Permissions"], highlight: SIGN_IN },
      { version: "September 2023", steps: ["Introduction and sign in", "Child", "Permissions"], highlight: "Introduction and sign in" },
      {
        version: "April 2024",
        steps: ["Introduction and sign in", "Child", "Subjects", "Interests", "Permissions"],
        highlight: "Introduction and sign in",
      },
      {
        version: "November 2024",
        steps: ["Introduction", "Child", "Subjects", "Interests", "Sample feed", SIGN_IN, "Permissions"],
        highlight: SIGN_IN,
        note: "For three days",
      },
      {
        version: "December 2026",
        steps: ["Welcome", "Child", "Interests", "YouTube habits", "A real question", "One-week test", SIGN_IN, "Permissions", "Plans", "First video"],
        highlight: SIGN_IN,
      },
    ],
  },
  note: "The child’s name in the screens, Leo, and the parent’s email are sample data. The sample feed shows one frame from each clip.",
  link: { href: "https://link.kidovo.com/RL7v/promad", label: "Download Kidzovo" },
}
