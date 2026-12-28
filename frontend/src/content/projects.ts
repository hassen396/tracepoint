export type FlowStage = {
  name: string;
  detail: string;
};

type DesignNote = {
  title: string;
  detail: string;
};

export type Project = {
  slug: string;
  name: string;
  category: string;
  description: string;
  focus: readonly string[];
  problem: string;
  architecture: {
    description: string;
    stages: readonly FlowStage[];
  };
  decisions: readonly DesignNote[];
  challenges: readonly DesignNote[];
};

export const featuredProject: Project = {
  slug: "contact-pipeline",
  name: "Tracepoint",
  category: "Flagship case study",
  description: "A developer portfolio with a Go backend for contact messages, moderated Journal comments, and private Markdown draft previews.",
  focus: ["Next.js", "Go", "PostgreSQL"],
  problem: "Tracepoint needed to accept contact messages, support discussion on Journal posts, and give the owner a private space to review both. A visitor should be able to retry a submission after a network error, and the owner should be able to preview a new post before publishing it.",
  architecture: {
    description: "Next.js serves the site and forwards form submissions to a Go API built with Gin. The API validates writes and uses GORM and PostgreSQL for contact messages, comment moderation, and owner sessions. Published posts and draft previews share the same Markdown renderer.",
    stages: [
      { name: "Contact form", detail: "Submit through a server action" },
      { name: "Go API", detail: "Validate and deduplicate" },
      { name: "PostgreSQL", detail: "Store for private review" },
    ],
  },
  decisions: [
    {
      title: "Authorize owner actions on the backend",
      detail: "Next.js attaches its API token on the server. The Go API also checks the owner session for private reads and writes. Draft previews verify the session before reading the requested Markdown file.",
    },
    {
      title: "Keep Journal posts in Markdown",
      detail: "Posts are edited as files. Drafts and published posts share rendering, and the public routes select only published entries. Comments are stored separately with a moderation status.",
    },
    {
      title: "Keep the portfolio readable during outages",
      detail: "The public pages and Markdown posts can render independently of the API. The email link gives visitors another way to reach out when the contact form cannot save a message.",
    },
  ],
  challenges: [
    {
      title: "A request times out after the database writes",
      detail: "A retry with the same submission ID and fields returns the existing result. The database transaction keeps the replay check, rate limit, and write consistent when requests arrive together.",
    },
    {
      title: "The database becomes unavailable",
      detail: "The readiness check reports the dependency failure while the liveness check still reports that the API process responds. The form preserves the visitor’s text and reports that it could not confirm the save.",
    },
  ],
};

export const projects: readonly Project[] = [
  featuredProject,
  {
    slug: "ledger-service",
    name: "Ledger service",
    category: "Demo case study",
    description: "A design for a ledger that can explain every balance change and safely handle a retried transfer.",
    focus: ["Go", "PostgreSQL", "Idempotency"],
    problem: "A wallet needs to answer two questions: how much can this account spend, and what caused that balance? A transfer must leave a durable record and keep both accounts consistent, even when the caller retries after a timeout or two requests spend from the same account.",
    architecture: {
      description: "A Go HTTP handler validates the amount, currency, and idempotency key. The transfer service claims the key, locks both accounts, and checks the spending rules inside one PostgreSQL transaction. That transaction writes the paired postings, updates the balances, and stores the successful result together.",
      stages: [
        { name: "Transfer API", detail: "Validate the request" },
        { name: "Transfer service", detail: "Check spending rules" },
        { name: "PostgreSQL", detail: "Commit entries and balances" },
      ],
    },
    decisions: [
      {
        title: "Keep a balanced journal",
        detail: "Store positive and negative postings that sum to zero per transfer and currency. Represent amounts in integer minor units and keep this demo to same-currency transfers. Record corrections as new reversing entries so the original history stays auditable.",
      },
      {
        title: "Keep balances close to the journal",
        detail: "Maintain one balance row per account and currency for frequent reads. Update it in the same transaction as the postings. The journal can reconstruct those balances, which gives reconciliation a second way to verify them.",
      },
    ],
    challenges: [
      {
        title: "The response goes missing after commit",
        detail: "Scope a unique idempotency key to the caller and transfer operation. Store the normalized request and successful result with the transfer. A retry with equivalent inputs returns the existing result. Reusing the key with different inputs returns a conflict.",
      },
      {
        title: "Two transfers spend from the same account",
        detail: "Lock the affected balance rows in a stable order and check available funds after acquiring the locks. The second transaction sees the balance left by the first. A test with concurrent debits should verify that only transfers with sufficient funds commit.",
      },
    ],
  },
  {
    slug: "webhook-delivery",
    name: "Webhook delivery",
    category: "Demo case study",
    description: "A design for delivering events over HTTP with bounded retries, observable failures, and a record of each attempt.",
    focus: ["HTTP", "PostgreSQL", "Event processing"],
    problem: "An application needs to notify subscribers when a business event commits. Subscribers can be slow or unavailable, and a worker can lose the response after the subscriber has processed the event. The system needs to preserve the delivery intent and show operators what happened.",
    architecture: {
      description: "The producer writes one outbox record per matching subscription in the same PostgreSQL transaction as the business change. A worker leases due deliveries, sends their payloads over HTTP outside the database transaction, then records each attempt and schedules any retry. A successful response marks that delivery complete.",
      stages: [
        { name: "Event producer", detail: "Write delivery intent" },
        { name: "Delivery worker", detail: "Lease due deliveries" },
        { name: "Subscriber", detail: "Receive the event" },
      ],
    },
    decisions: [
      {
        title: "Start with a PostgreSQL outbox",
        detail: "Keep delivery intent in the same database as the business change. Workers can start independently of the request path, and a committed event is visible to a worker even if the producer stops immediately after commit.",
      },
      {
        title: "Use bounded retries",
        detail: "Retry timeouts, rate limits, and selected server errors with exponential backoff and jitter. Respect a valid Retry-After header within the retry window. Stop on permanent errors or when the budget is exhausted. Persist the attempt number, status, and next eligible time for inspection.",
      },
    ],
    challenges: [
      {
        title: "The receiver processes the event twice",
        detail: "Send the same delivery ID across attempts so subscribers can deduplicate. Claim each delivery with a lease and accept completion only from the current lease holder. Lease recovery may cause another send, so consumers should treat delivery as at least once.",
      },
      {
        title: "One endpoint falls behind",
        detail: "Use per-endpoint concurrency limits so a failing subscriber cannot consume the entire worker pool. Track delivery age, retry rate, and terminal failures. Independent retries can change arrival order, so include an event version where receivers need to detect stale updates.",
      },
    ],
  },
];
