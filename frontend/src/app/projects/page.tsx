import type { Metadata } from "next";
import { PageIntro } from "@/components/page-intro";
import { ProjectGrid } from "@/components/project-grid";
import { projects } from "@/content/projects";

export const metadata: Metadata = { title: "Projects" };

export default function ProjectsPage() {
  return (
    <>
      <PageIntro title="Projects">Backend design explorations covering data consistency, delivery, and system behavior.</PageIntro>
      <section aria-labelledby="case-studies" className="home-section">
        <div className="section-heading"><h2 id="case-studies">Demo case studies</h2></div>
        <ProjectGrid projects={projects} />
      </section>
    </>
  );
}
