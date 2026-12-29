import Link from "next/link";
import { YiddishText } from "@/components/YiddishText";

type StaticPageLayoutProps = {
  title: string;
  contentHtml: string;
  exampleText?: string;
  exampleHref?: string;
};

export default function StaticPageLayout({
  title,
  contentHtml,
  exampleText,
  exampleHref,
}: StaticPageLayoutProps) {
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
        dangerouslySetInnerHTML={{ __html: contentHtml }}
      />
    </div>
  );
}
