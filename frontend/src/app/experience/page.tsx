import type { Metadata } from "next";
import { PageIntro } from "@/components/page-intro";

export const metadata: Metadata = { title: "Experience" };

export default function ExperiencePage() {
  return <PageIntro title="Experience">Professional history will be added here.</PageIntro>;
}
