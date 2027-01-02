export const site = {
  name: "OrganUI",
  url: "https://organui.com",
  title: "OrganUI · Healthcare & life science UI for humans and agents",
  description:
    "Open-source components for healthcare and life sciences, installed as source with the shadcn CLI.",
  socialImage: "/opengraph-image",
  repo: "organui/organui",
  repository: "https://github.com/organui/organui",
  x: "https://x.com/organui",
} as const

// Preview and development builds should never be indexed as the public site.
export const isProduction = process.env.VERCEL_ENV === "production"
