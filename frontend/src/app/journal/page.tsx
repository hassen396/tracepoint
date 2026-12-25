import type { Metadata } from "next";
import { PageIntro } from "@/components/page-intro";

export const metadata: Metadata = { title: "Journal" };

export default function JournalPage() {
  return <PageIntro title="Journal">A place for engineering ideas and notes from my journey. The first entry is coming soon.</PageIntro>;
}
