import { PageIntro } from "@/components/page-intro";
import { ProjectGrid } from "@/components/project-grid";
import { projects } from "@/content/projects";
import { staticPageMetadata } from "@/lib/metadata";

export const metadata = staticPageMetadata("/projects");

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
