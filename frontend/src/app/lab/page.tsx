import Link from "next/link";
import { PageIntro } from "@/components/page-intro";
import { demonstrations } from "@/content/lab";
import { featuredProject } from "@/content/projects";
import { staticPageMetadata } from "@/lib/metadata";

export const metadata = staticPageMetadata("/lab");

export default function LabPage() {
  return (
    <>
      <PageIntro title="Engineering Lab">Interactive experiments in backend engineering.</PageIntro>
      <section className="lab-overview" aria-labelledby="working-system">
        <div>
          <p className="eyebrow">{featuredProject.category}</p>
          <h2 id="working-system">{featuredProject.name}</h2>
          <p>{featuredProject.description}</p>
        </div>
        <Link href={`/projects/${featuredProject.slug}`} className="text-link">Read the case study <span aria-hidden="true">→</span></Link>
      </section>
      <section className="home-section" aria-labelledby="planned-experiments">
        <div className="section-heading"><h2 id="planned-experiments">Planned experiments</h2></div>
        <ul className="lab-grid" role="list">
          {demonstrations.map(({ name, description }) => (
            <li key={name} className="lab-card">
              <p className="eyebrow">Coming soon</p>
              <h3>{name}</h3>
              <p>{description}</p>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
