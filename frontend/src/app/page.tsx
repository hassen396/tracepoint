import Link from "next/link";
import { ProjectGrid } from "@/components/project-grid";
import { RequestFlow } from "@/components/request-flow";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";
import { staticPageMetadata } from "@/lib/metadata";

export const metadata = staticPageMetadata("/");

export default function HomePage() {
  return (
    <>
      <section className="hero" aria-labelledby="intro">
        <div>
          <p className="eyebrow hero-name"><span aria-hidden="true" />{profile.name}</p>
          <h1 id="intro">{profile.role}<br /><em>with a backend focus.</em></h1>
          <p className="hero-description">{profile.introduction}</p>
          <div className="actions">
            <Link className="button button-primary" href="/projects">View my work <span aria-hidden="true">↗</span></Link>
            <Link className="button button-secondary" href="/contact">Contact me</Link>
          </div>
        </div>
        <RequestFlow />
      </section>

      <section className="home-section" aria-labelledby="work">
        <div className="section-heading">
          <h2 id="work">Selected work</h2>
          <Link href="/projects" className="text-link">All projects <span aria-hidden="true">→</span></Link>
        </div>
        <ProjectGrid projects={projects} />
      </section>
      <section className="home-section" aria-labelledby="capabilities">
        <div className="section-heading"><h2 id="capabilities">Technical capabilities</h2></div>
        <dl className="capabilities">
          {profile.capabilities.map(({ title, detail }) => (
            <div key={title}><dt>{title}</dt><dd>{detail}</dd></div>
          ))}
        </dl>
      </section>
    </>
  );
}
