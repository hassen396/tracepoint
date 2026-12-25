import Link from "next/link";
import type { Project } from "@/content/projects";

export function ProjectGrid({ projects }: { projects: readonly Project[] }) {
  return (
    <div className="project-grid">
      {projects.map(({ slug, name, category, description, focus, architecture }) => (
        <article key={slug} className="project-card" data-project={slug}>
          <div className="project-visual">
            <ol className="project-flow" aria-label="System flow" role="list">
              {architecture.stages.map(({ name }) => <li key={name}>{name}</li>)}
            </ol>
          </div>
          <div className="project-card-body">
            <p className="eyebrow">{category}</p>
            <h3>
              <Link href={`/projects/${slug}`}>
                {name} <span className="card-arrow" aria-hidden="true">↗</span>
              </Link>
            </h3>
            <p className="project-description">{description}</p>
            <ul className="tag-list" aria-label="Technical focus">
              {focus.map((tag) => <li key={tag}>{tag}</li>)}
            </ul>
          </div>
        </article>
      ))}
    </div>
  );
}
