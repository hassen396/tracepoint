import type { Metadata } from "next";
import { PageIntro } from "@/components/page-intro";
import { demonstrations } from "@/content/lab";

export const metadata: Metadata = { title: "Engineering Lab" };

export default function LabPage() {
  return (
    <>
      <PageIntro title="Engineering Lab">Interactive experiments in backend engineering.</PageIntro>
      <ul className="grid gap-4 sm:grid-cols-2">
        {demonstrations.map(({ name, description }) => (
          <li key={name} className="project-card">
            <p className="eyebrow">Coming soon</p>
            <h2>{name}</h2>
            <p>{description}</p>
          </li>
        ))}
      </ul>
    </>
  );
}
