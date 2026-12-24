import Link from "next/link";
import { parseMarkdown } from "@/lib/markdown";
import { YiddishText } from "@/components/YiddishText";

type StaticPageLayoutProps = {
  title: string;
  content: string;
  exampleText?: string;
  exampleHref?: string;
};

export default function StaticPageLayout({
  title,
  content,
  exampleText,
  exampleHref,
}: StaticPageLayoutProps) {
  const html = parseMarkdown(content);

  return (
    <div className="page-shell space-y-6">
      <h1>{title}</h1>
      {exampleText && exampleHref && (
        <div className="content-prose">
          <span className="mr-2">Example:</span>
          <Link href={exampleHref} className="app-link">
            <YiddishText>{exampleText}</YiddishText>
          </Link>
        </div>
      )}
      <div
        className="content-prose"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </div>
  );
}
