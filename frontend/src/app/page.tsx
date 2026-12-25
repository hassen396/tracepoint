import Link from "next/link";
import { ProjectGrid } from "@/components/project-grid";
import { RequestFlow } from "@/components/request-flow";
import { formatPostDate, getPublishedPosts } from "@/content/journal";
import { profile } from "@/content/profile";
import { featuredProject, projects } from "@/content/projects";
import { staticPageMetadata } from "@/lib/metadata";

export const metadata = staticPageMetadata("/");

export default async function HomePage() {
  const [latestPost] = await getPublishedPosts();

  return (
    <>
      <section className="hero" aria-labelledby="intro">
        <div className="hero-copy">
          <p className="eyebrow hero-name"><span aria-hidden="true" />{profile.role}</p>
          <h1 id="intro">I’m {profile.name}. <em>I build backend systems.</em></h1>
          <p className="hero-description">{profile.introduction}</p>
          <div className="actions">
            <Link className="button button-primary" href="/projects">View my work <span aria-hidden="true">↗</span></Link>
            <Link className="button button-secondary" href="/contact">Contact me</Link>
          </div>
        </div>
        <RequestFlow
          caption="Tracepoint contact pipeline"
          stages={featuredProject.architecture.stages}
          link={{ href: `/projects/${featuredProject.slug}`, label: "Explore the architecture" }}
        />
      </section>

      <section className="home-section" aria-labelledby="work">
        <div className="section-heading">
          <h2 id="work">Selected work</h2>
          <Link href="/projects" className="text-link">All projects <span aria-hidden="true">→</span></Link>
        </div>
        <ProjectGrid projects={projects} />
      </section>

      <section className="home-section" aria-labelledby="capabilities">
        <div className="section-heading">
          <h2 id="capabilities">Technical focus</h2>
          <Link href="/about" className="text-link">About me <span aria-hidden="true">→</span></Link>
        </div>
        <dl className="capabilities">
          {profile.capabilities.map(({ title, detail }) => (
            <div key={title}><dt>{title}</dt><dd>{detail}</dd></div>
          ))}
        </dl>
      </section>

      {latestPost && (
        <section className="home-section" aria-labelledby="latest-note">
          <div className="section-heading">
            <h2 id="latest-note">From the Journal</h2>
            <Link href="/journal" className="text-link">All notes <span aria-hidden="true">→</span></Link>
          </div>
          <article className="journal-feature">
            <time className="eyebrow" dateTime={latestPost.date}>{formatPostDate(latestPost.date)}</time>
            <div>
              <h3><Link href={`/journal/${latestPost.slug}`}>{latestPost.title}</Link></h3>
              <p>{latestPost.summary}</p>
            </div>
          </article>
        </section>
      )}
    </>
  );
}
