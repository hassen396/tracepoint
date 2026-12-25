type Profile = {
  name: string;
  role: string;
  email: string;
  githubHandle: string;
  linkedinHandle: string;
  linkedinUrl?: string;
  introduction: string;
  capabilities: readonly { title: string; detail: string }[];
};

export const brand = {
  name: "Tracepoint",
  motto: "Follow the work.",
};

export const profile: Profile = {
  name: "smilex",
  role: "Software engineer",
  email: "smilex396@gmail.com",
  githubHandle: "hassen396",
  linkedinHandle: "push_and_pop",
  introduction:
    "I work on the parts of software that move data, connect systems, and make complex workflows easier to reason about.",
  capabilities: [
    { title: "Backend & APIs", detail: "Go, .NET, REST APIs, and service integration" },
    { title: "Data & payments", detail: "Databases, financial workflows, and payment systems" },
    { title: "Systems & tooling", detail: "Distributed systems, Linux, Docker, and domain-driven design" },
  ],
};

export const githubUrl = `https://github.com/${profile.githubHandle}`;
