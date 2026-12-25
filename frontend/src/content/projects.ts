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
  name: "Tracepoint contact pipeline",
  category: "Implemented case study",
  description: "A real contact workflow with a Go API, durable PostgreSQL storage, and private message review.",
  focus: ["Next.js", "Go", "PostgreSQL"],
  problem: "The portfolio needs a way to accept a message and confirm that it was actually saved. Visitors also need a clear way to retry after a network error, and the portfolio should still offer email when the form is unavailable.",
  architecture: {
    description: "A Next.js server action forwards the submitted form fields and a submission ID to a token-protected Gin API. The API applies its own validation, then stores the message through GORM. PostgreSQL holds the inbox and the application reports success after the write is confirmed.",
    stages: [
      { name: "Contact form", detail: "Submit through a server action" },
      { name: "Go API", detail: "Validate and deduplicate" },
      { name: "PostgreSQL", detail: "Store for private review" },
    ],
  },
  decisions: [
    {
      title: "Keep credentials on the server",
      detail: "Next.js attaches the shared token on the server. PostgreSQL access is reserved for private review, and the API exposes only message submission and operational endpoints.",
    },
    {
      title: "Make the form optional",
      detail: "Enable the form through frontend deployment configuration. The public email link stays available, so the rest of the portfolio can run independently of the API.",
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
