import { PageIntro } from "@/components/page-intro";
import { githubUrl, profile } from "@/content/profile";
import { contactApiConfig } from "@/lib/contact-api";
import { staticPageMetadata } from "@/lib/metadata";
import { ContactForm } from "./contact-form";

export const metadata = staticPageMetadata("/contact");

export default function ContactPage() {
  return (
    <>
      <PageIntro title="Contact">Get in touch about engineering roles, project collaborations, or contract work.</PageIntro>
      <div className="contact-layout">
        <section className="contact-channels" aria-labelledby="direct-contact">
          <h2 id="direct-contact">Get in touch</h2>
          <dl className="contact-list">
            <div><dt>Email</dt><dd><a href={`mailto:${profile.email}`}>{profile.email}</a></dd></div>
            <div><dt>GitHub</dt><dd><a href={githubUrl}>{profile.githubHandle} <span aria-hidden="true">↗</span></a></dd></div>
            {profile.linkedinUrl && <div><dt>LinkedIn</dt><dd><a href={profile.linkedinUrl}>{profile.linkedinHandle}</a></dd></div>}
          </dl>
        </section>
        {contactApiConfig() && <ContactForm />}
      </div>
    </>
  );
}
