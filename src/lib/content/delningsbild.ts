import teamBild from "@/assets/ekorrit-team-delning.jpg.asset.json";

/** Gemensam delningsbild, separat från den oförändrade bilden på startsidan. */
export const STANDARD_DELNINGSBILD = [
  { property: "og:image", content: `https://ekorrit.se${teamBild.url}` },
  { property: "og:image:secure_url", content: `https://ekorrit.se${teamBild.url}` },
  { property: "og:image:type", content: "image/jpeg" },
  { property: "og:image:width", content: "1200" },
  { property: "og:image:height", content: "630" },
  { property: "og:image:alt", content: "Ekorrits team samlat kring ett bord" },
  { name: "twitter:image", content: `https://ekorrit.se${teamBild.url}` },
  { name: "twitter:image:alt", content: "Ekorrits team samlat kring ett bord" },
];
