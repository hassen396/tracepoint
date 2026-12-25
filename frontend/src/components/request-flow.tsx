import Link from "next/link";
import type { FlowStage } from "@/content/projects";

type Props = {
  caption: string;
  stages: readonly FlowStage[];
  link?: { href: string; label: string };
};

export function RequestFlow({ caption, stages, link }: Props) {
  return (
    <figure className="request-flow">
      <figcaption><span className="flow-dot" aria-hidden="true" />{caption}</figcaption>
      <ol role="list">
        {stages.map(({ name, detail }) => (
          <li key={name}>
            <span className="flow-node" aria-hidden="true" />
            <div><strong>{name}</strong><span>{detail}</span></div>
          </li>
        ))}
      </ol>
      {link && (
        <Link className="flow-link" href={link.href}>
          {link.label} <span aria-hidden="true">↗</span>
        </Link>
      )}
    </figure>
  );
}
