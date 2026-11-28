import type { SkillGroup } from "../types/content";

/**
 * Technologies and practices taken from production work already documented
 * on this site. This is not a scored inventory.
 */
export const skillGroups: SkillGroup[] = [
  {
    id: "frontend",
    title: "Frontend Engineering",
    items: [
      "React",
      "TypeScript",
      "Vue",
      "Next.js",
      "Nuxt.js",
      "Angular",
      "Astro",
      "Micro Frontends",
    ],
  },
  {
    id: "backend",
    title: "Backend Engineering",
    items: ["Node.js", "Express", "Laravel", "Spring Boot", "Strapi", "REST APIs"],
  },
  {
    id: "architecture",
    title: "Architecture & Infrastructure",
    items: ["PostgreSQL", "MySQL", "MongoDB", "Redis", "Docker", "CI/CD", "AWS"],
  },
  {
    id: "practices",
    title: "Engineering Practices",
    items: [
      "System design",
      "API design",
      "Testing",
      "Performance optimization",
      "Production debugging",
      "Release ownership",
    ],
  },
];

export const dailyTools = ["Git", "GitHub Actions", "Jira", "Figma"];
