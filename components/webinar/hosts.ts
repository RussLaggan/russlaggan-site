import type { WebinarId } from "./types";

export const ZOOM_LINK_AI_DONE = ""; // ZOOM LINK PLACEHOLDER: waiting on Russ
export const ZOOM_LINK_BEST_KNOWN_BRAND = ""; // ZOOM LINK PLACEHOLDER: waiting on Russ

const ZOOM_LINKS: Record<WebinarId, string> = {
  "ai-operator": ZOOM_LINK_AI_DONE,
  "best-known-brand": ZOOM_LINK_BEST_KNOWN_BRAND,
};

export function zoomLinkFor(id: WebinarId) {
  return ZOOM_LINKS[id].trim();
}

export const hosts = [
  {
    name: "Russ Laggan",
    role: "Host · Speaker, author, and coach",
    photo: "/images/russ-portrait.webp",
    bio: "Russ walked into real estate in 2005, and by mid-2008 he was running his own office, at 36. He then led a team of 15 to recruit 1,692 agents in a single year. He is the author of Be Followable and the creator of the Spheramid System, and he is co-founder and CRO of Best Known Brand. He helps people get out of what he calls the death loop, where success leads to burnout, by building something that attracts people rather than chasing them.",
  },
  {
    name: "Brett K. Moore",
    role: "Co-led by · Creator of AI Done, author of AI or Die",
    photo: "/images/brett-k-moore.webp",
    bio: "Brett is the founder of Best Known Brand and the creator of AI Done, a done-for-you AI system for businesses. He served as personal COO to Vernon Altman, co-founder of Bain & Company, and has consulted with organizations including MIT, Cleveland Clinic, and Next Home. He co-authored AI or Die, a practical survival guide to AI for small businesses, and coaches leaders on putting AI to work.",
  },
] as const;
