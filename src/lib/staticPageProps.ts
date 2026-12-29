import { getPage, getAllPages } from "@/lib/pages";
import { parseMarkdown } from "@/lib/markdown";
import { GetStaticPaths, GetStaticProps } from "next";

type PageData = {
  title: string;
  contentHtml: string;
};

export const getStaticPaths: GetStaticPaths = async () => {
  const pages = getAllPages();
  return {
    paths: pages.map((page) => ({
      params: { slug: page.slug },
    })),
    fallback: false,
  };
};

export const getStaticProps: GetStaticProps<{ page: PageData; slug: string }> = async ({
  params,
}) => {
  const slug = params?.slug as string;
  const page = getPage(slug);
  if (!page) return { notFound: true };
  return {
    props: {
      page: {
        title: page.title,
        contentHtml: parseMarkdown(page.content),
      },
      slug,
    },
  };
};
