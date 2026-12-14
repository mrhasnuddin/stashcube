import type { Metadata } from "next";
import { ItemCollection } from "@/components/ItemCollection";
import { ViewToggle } from "@/components/ViewToggle";
import { PageHeader } from "@/components/PageHeader";
import { latestItems } from "@/lib/content";
import { pageMeta } from "@/lib/site";

export const metadata: Metadata = pageMeta({
  title: "Latest additions",
  description: "The latest curated frontend tools, AI agent skills, shaders, and website references added to Stashcube, newest first.",
  path: "/new",
});

export default function NewPage() {
  const items = latestItems(48);
  return (
    <>
      <PageHeader trail={[{ label: "Latest additions" }]} />
      <div className="page-head">
        <h1 className="page-title">Latest additions</h1>
        <p>The newest links, most recent first.</p>
      </div>
      <div className="listing-bar">
        <p className="label result-count">{items.length} links</p>
        <ViewToggle />
      </div>
      <ItemCollection items={items} />
    </>
  );
}
