import Link from "next/link";
import type { Project } from "@/content/projects";

export function ProjectGrid({ projects }: { projects: readonly Project[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {projects.map((project) => (
        <article key={project.slug} className="project-card">
          <p className="eyebrow">{project.category}</p>
          <h3><Link href={`/projects/${project.slug}`}>{project.name} <span aria-hidden="true">↗</span></Link></h3>
          <p>{project.description}</p>
          <ul className="tag-list" aria-label="Technical focus">
            {project.focus.map((tag) => <li key={tag}>{tag}</li>)}
          </ul>
        </article>
      ))}
    </div>
  );
}
