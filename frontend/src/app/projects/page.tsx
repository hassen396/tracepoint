import { PageIntro } from "@/components/page-intro";
import { ProjectGrid } from "@/components/project-grid";
import { projects } from "@/content/projects";
import { staticPageMetadata } from "@/lib/metadata";

export const metadata = staticPageMetadata("/projects");

export default function ProjectsPage() {
  return (
    <>
      <PageIntro title="Projects">Tracepoint’s working backend and design studies in data consistency and reliable delivery.</PageIntro>
      <section aria-labelledby="case-studies" className="home-section">
        <div className="section-heading"><h2 id="case-studies">Case studies</h2></div>
        <ProjectGrid projects={projects} />
      </section>
    </>
  );
}
