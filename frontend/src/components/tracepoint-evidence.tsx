import Image from "next/image";
import { retryTest, tracepointWorkflows } from "@/content/tracepoint-evidence";

export function TracepointEvidence() {
  return (
    <>
      <section className="home-section" aria-labelledby="owner-workflows">
        <div className="section-heading"><h2 id="owner-workflows">Inside the owner dashboard</h2></div>
        <p className="evidence-note">Captured in a local Tracepoint instance with sample data.</p>
        {tracepointWorkflows.map(({ title, description, screenshots }) => (
          <div className="evidence-workflow" key={title}>
            <div className="article-content">
              <h3>{title}</h3>
              <p>{description}</p>
            </div>
            <div className="evidence-screens">
              {screenshots.map(({ image, alt, caption }) => (
                <figure key={caption}>
                  <a className="evidence-image" href={image.src} aria-label={`Open full-size screenshot. ${alt}`}>
                    <Image src={image} alt={alt} sizes="(max-width: 768px) calc(100vw - 2rem), 850px" />
                  </a>
                  <figcaption>{caption}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        ))}
      </section>

      <section className="home-section" aria-labelledby="retry-test">
        <div className="section-heading"><h2 id="retry-test">Six requests, one stored message</h2></div>
        <div className="retry-evidence">
          <div className="article-content">
            <p>
              The local test sent {retryTest.requestCount} concurrent <code>POST /api/v1/contact-messages</code> requests
              with the same submission UUID, name, email, and message. It counted the rows in PostgreSQL for that UUID
              after all six responses had arrived.
            </p>
            <ol className="retry-steps">
              <li>The API takes a PostgreSQL transaction lock before looking up the submission ID.</li>
              <li>The first request finds no existing row, checks the rate limit, then inserts and commits the message.</li>
              <li>The remaining requests find the committed row and return success for the exact replay.</li>
            </ol>
            <p>
              A separate request reused the UUID with a different message. The API returned <code>409 Conflict</code> and
              the database still held one row. The shared transaction lock keeps the write path simple for this inbox
              and serializes new contact submissions.
            </p>
          </div>
          <div className="retry-result">
            <p><strong>{retryTest.storedRows}</strong> stored row for the submission ID</p>
            <dl>
              {retryTest.outcomes.map(({ status, count, description }) => (
                <div key={status}>
                  <dt><code>{status}</code></dt>
                  <dd><strong>{count} {count === 1 ? "response" : "responses"}</strong><span>{description}</span></dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>
    </>
  );
}
