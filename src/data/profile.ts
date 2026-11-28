import type { NavItem } from "../types/content";

export const site = {
  url: "https://portfolio.doannguyenlam.name.vn/",
  title: "Lam Doan | Senior Frontend Engineer",
  description:
    "Portfolio of Lam Doan, a senior frontend engineer building scalable web applications with React, TypeScript, Vue, and Node.js.",
};

export const profile = {
  name: "Doan Nguyen Lam",
  preferredName: "Lam Doan",
  wordmark: "LAM.DEV",
  role: "Senior Frontend Engineer",
  location: "Vietnam",
  years: "4.5",
  email: "doannguyenlam13072000@gmail.com",
  resume: {
    href: "/files/DoanNguyenLam.pdf",
    label: "Resume",
  },
  /** Toggle the hero status without touching layout code. */
  availability: {
    available: true,
    label: "Open to conversations",
  },
  socials: [
    {
      name: "LinkedIn",
      handle: "lam-doan-nguyen",
      url: "https://www.linkedin.com/in/lam-doan-nguyen/",
    },
    {
      name: "GitHub",
      handle: "doannguyenlam13072000",
      url: "https://github.com/doannguyenlam13072000",
    },
    {
      name: "Facebook",
      handle: "casbiener",
      url: "https://www.facebook.com/casbiener/",
    },
    {
      name: "Instagram",
      handle: "lamdoannguyen",
      url: "https://www.instagram.com/lamdoannguyen/",
    },
  ],
};

export const hero = {
  eyebrow: "Software Engineer · Frontend / Full-stack",
  headline: "Building digital products with an engineering mindset.",
  description:
    "I build scalable web applications, thoughtful user experiences, and reliable software systems.",
  focus: ["React", "TypeScript", "Vue", "Node.js", "System Architecture"],
};

export const about = {
  title: "Maintainable software for real products.",
  paragraphs: [
    "I’m a senior frontend engineer with 4.5 years of experience building and maintaining large-scale e-commerce and enterprise web applications across Vietnam, Israel, the US, and Japan.",
    "The work usually sits close to the product: ordering, delivery, membership, content systems, authentication, and the integrations that connect them. I have done that with Vietnamese startups, Japanese enterprises, and global product teams.",
    "I care about software other engineers can keep shipping. Clear structure, careful interfaces, and ownership through release matter as much as the first implementation.",
  ],
};

export const navigation: NavItem[] = [
  { href: "#work", id: "work", label: "Work" },
  { href: "#experience", id: "experience", label: "Experience" },
  { href: "#engineering", id: "engineering", label: "Engineering" },
  { href: "#about", id: "about", label: "About" },
  { href: "#contact", id: "contact", label: "Contact" },
];
