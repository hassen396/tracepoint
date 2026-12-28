import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageIntro } from "@/components/page-intro";
import { RequestFlow } from "@/components/request-flow";
import { TracepointEvidence } from "@/components/tracepoint-evidence";
import { featuredProject, projects } from "@/content/projects";
import { pageMetadata } from "@/lib/metadata";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((entry) => entry.slug === slug);
  if (!project) notFound();
  return pageMetadata(`/projects/${slug}`, { title: project.name, description: project.description });
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const index = projects.findIndex((entry) => entry.slug === slug);
  const project = projects[index];
  if (!project) notFound();
  const flagship = project.slug === featuredProject.slug;
  const nextProject = projects[(index + 1) % projects.length];

  return (
    <article>
      <Link href="/projects" className="text-link back-link">← All projects</Link>
      <p className="eyebrow article-label">{project.category}</p>
      <PageIntro title={project.name}>{project.description}</PageIntro>
      {flagship && (
        <nav className="evidence-jumps" aria-label="Case study highlights">
          <a className="button button-primary" href="#owner-workflows">See the owner workflows <span aria-hidden="true">↓</span></a>
          <a className="button button-secondary" href="#retry-test">Read the retry test <span aria-hidden="true">↓</span></a>
        </nav>
      )}
      <div className="case-study-layout">
        <div className="article-content">
          <section aria-labelledby="problem">
            <h2 id="problem">Problem</h2>
            <p>{project.problem}</p>
          </section>
          <section aria-labelledby="architecture">
            <h2 id="architecture">Architecture</h2>
            <p>{project.architecture.description}</p>
          </section>
        </div>
        <aside className="case-study-sidebar" aria-label="Architecture overview">
          <RequestFlow caption="System flow" stages={project.architecture.stages} />
          <nav className="article-outline" aria-label="On this page">
            <a href="#problem">Problem</a>
            <a href="#architecture">Architecture</a>
            <a href="#decisions">Technical decisions</a>
            <a href="#challenges">Challenges and solutions</a>
          </nav>
          <section aria-labelledby="technical-focus">
            <h2 id="technical-focus">Technical focus</h2>
            <ul className="tag-list">{project.focus.map((tag) => <li key={tag}>{tag}</li>)}</ul>
          </section>
        </aside>
        <div className="article-content">
          <section aria-labelledby="decisions">
            <h2 id="decisions">Technical decisions</h2>
            {project.decisions.map(({ title, detail }) => (
              <div key={title}><h3>{title}</h3><p>{detail}</p></div>
            ))}
          </section>
          <section aria-labelledby="challenges">
            <h2 id="challenges">Challenges and solutions</h2>
            {project.challenges.map(({ title, detail }) => (
              <div key={title}><h3>{title}</h3><p>{detail}</p></div>
            ))}
          </section>
        </div>
      </div>
      {flagship && <TracepointEvidence />}
      {nextProject.slug !== project.slug && (
        <Link className="next-project" href={`/projects/${nextProject.slug}`}>
          <span><span className="eyebrow">Next case study</span><strong>{nextProject.name}</strong></span>
          <span aria-hidden="true">→</span>
        </Link>
      )}
    </article>
  );
}
