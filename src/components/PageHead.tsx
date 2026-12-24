import Head from "next/head";

const SITE_URL = "https://loshnlab.com";

type PageHeadProps = {
  title: string;
  description: string;
  path: string;
  siteName?: string | null;
  titleDir?: "ltr" | "rtl";
};

export function PageHead({
  title,
  description,
  path,
  siteName = "LoshnLab",
  titleDir,
}: PageHeadProps) {
  const fullTitle = siteName ? `${title} - ${siteName}` : title;

  return (
    <Head>
      <title dir={titleDir}>{fullTitle}</title>
      <meta name="description" content={description} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={`${SITE_URL}${path}`} />
    </Head>
  );
}
