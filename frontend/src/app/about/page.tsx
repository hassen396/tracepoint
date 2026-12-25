import { PageIntro } from "@/components/page-intro";
import { profile } from "@/content/profile";
import { staticPageMetadata } from "@/lib/metadata";

export const metadata = staticPageMetadata("/about");

export default function AboutPage() {
  return (
    <>
      <PageIntro title={`About ${profile.name}`}>{profile.introduction}</PageIntro>
      <section className="home-section" aria-labelledby="interests">
        <div className="section-heading"><h2 id="interests">Technical interests</h2></div>
        <dl className="capabilities">
          {profile.capabilities.map(({ title, detail }) => (
            <div key={title}><dt>{title}</dt><dd>{detail}</dd></div>
          ))}
        </dl>
      </section>
    </>
  );
}
