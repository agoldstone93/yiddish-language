import { PageHead } from "@/components/PageHead";
import StaticPageLayout from "@/components/StaticPageLayout";
import { getStaticPaths, getStaticProps } from "@/lib/staticPageProps";

type PageProps = {
  slug: string;
  page: {
    title: string;
    contentHtml: string;
  };
};

export { getStaticPaths, getStaticProps };

export default function Page({ page, slug }: PageProps) {
  return (
    <>
      <PageHead
        title={page.title}
        description={`${page.title} on LoshnLab — Yiddish learning resource and verb conjugator.`}
        path={`/${slug}`}
      />
      <StaticPageLayout {...page} />
    </>
  );
}
