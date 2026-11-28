export type Motif = "rules" | "grid" | "bars" | "letters";
export type Tone = "dark" | "light";

export interface Experience {
  id: string;
  company: string;
  position: string;
  period: string;
  product: string;
  subtitle?: string;
  description: string;
  summary?: string;
  responsibilities: string[];
  technologies: string[];
  featured?: boolean;
  featuredOrder?: number;
  yearLabel?: string;
  motif?: Motif;
  tone?: Tone;
  letters?: string;
}

export interface SkillGroup {
  id: string;
  title: string;
  items: string[];
}

export interface NavItem {
  href: string;
  id: string;
  label: string;
}
