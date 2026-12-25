export type FlowStage = {
  name: string;
  detail: string;
};

const requestStages: readonly FlowStage[] = [
  { name: "Request", detail: "Validate input" },
  { name: "Domain", detail: "Apply rules" },
  { name: "Data", detail: "Persist state" },
];

type Props = {
  caption?: string;
  stages?: readonly FlowStage[];
};

export function RequestFlow({ caption = "Request lifecycle", stages = requestStages }: Props) {
  return (
    <figure className="request-flow">
      <figcaption><span className="flow-dot" aria-hidden="true" /> {caption}</figcaption>
      <ol role="list">
        {stages.map(({ name, detail }) => (
          <li key={name}>
            <span className="flow-node" aria-hidden="true" />
            <div><strong>{name}</strong><span>{detail}</span></div>
          </li>
        ))}
      </ol>
    </figure>
  );
}
