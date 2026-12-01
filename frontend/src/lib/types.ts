export type Lang = "pt" | "en";
export type L<T = string> = { pt: T; en: T };

export interface Portfolio {
  profile: {
    firstName: string;
    lastName: string;
    fullName: string;
    role: L;
    avatar: string;
    location: string;
    locationUrl: string;
    current: { title: L; company: string; url: string };
    email: string;
    github: string;
    links: { github: string; linkedin: string };
    resume: string;
  };
  metrics: { value: string; label: L }[];
  about: L<string[]>;
  approach: { key: string; icon: "branch" | "layers" | "shield" | "cloud"; title: L; text: L; proof: L }[];
  stack: { key: string; label: L; items: string[] }[];
  experience: {
    company: string;
    url: string | null;
    location: string;
    mode: L;
    positions: {
      title: L;
      type?: L;
      start: string;
      end: string | null;
      highlights: L<string[]>;
    }[];
  }[];
  education: { school: string; url: string | null; degree: L; period: L; notes: L }[];
  certifications: {
    issuer: string;
    name: string | L;
    date: string;
    hours: number;
    url: string | null;
    topics: L;
  }[];
  projects: {
    slug: string;
    name: string;
    kind: L;
    summary: L;
    details: L;
    tags: string[];
    architecture?: { flow: string[]; integrations: (string | L)[] };
    visual?: { accent: string; label: string; mobile?: boolean };
    story?: L<string>;
    features?: L<string[]>;
    repo: string | null;
    url: string | null;
  }[];
  languages: { name: L; level: L }[];
}

export interface Repo {
  name: string;
  description: string | null;
  language: string | null;
  stars: number;
  url: string;
  homepage: string | null;
  pushedAt: string | null;
}
