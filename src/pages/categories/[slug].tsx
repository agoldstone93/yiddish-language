import { PageHead } from "@/components/PageHead";
import StaticPageLayout from "@/components/StaticPageLayout";
import { getAllCategories, getCategory, renderCategoryContent } from "@/lib/categories";
import { getVerb } from "@/lib/verbs";
import { GetStaticPaths, GetStaticProps } from "next";

type CategoryPageProps = {
	slug: string;
	category: {
		name: string;
		contentHtml: string;
		exampleHref?: string;
		exampleText?: string;
	};
};

export const getStaticPaths: GetStaticPaths = async () => {
	const categories = getAllCategories();
	return {
		paths: categories.map((cat) => ({ params: { slug: cat.id } })),
		fallback: false,
	};
};

export const getStaticProps: GetStaticProps<CategoryPageProps> = async ({
	params,
}) => {
	const slug = params?.slug as string;
	const category = getCategory(slug);
	if (!category) return { notFound: true };
	const exampleSlug = category.exampleSlug;

	// Try to get a Yiddish lemma from the verb file matching the example slug
	let exampleDisplay = category.exampleLabel || exampleSlug;
	if (exampleSlug) {
		const verb = getVerb(exampleSlug);
		if (verb?.lemma?.yiddish) {
			exampleDisplay = verb.lemma.yiddish;
		}
	}

	const exampleLabel = exampleDisplay;
	const exampleHref = exampleSlug ? `/verbs/${exampleSlug}` : undefined;
	return {
		props: {
			slug,
			category: {
				name: category.name,
				contentHtml: renderCategoryContent(category.content),
				exampleHref,
				exampleText: exampleLabel,
			},
		},
	};
};

export default function CategoryPage({ category, slug }: CategoryPageProps) {
	return (
		<>
			<PageHead
				title={category.name}
				description={`Learn about ${category.name} in Yiddish — conjugation guide with examples.`}
				path={`/categories/${slug}`}
			/>
			<StaticPageLayout
				title={category.name}
				contentHtml={category.contentHtml}
				exampleHref={category.exampleHref}
				exampleText={category.exampleText}
			/>
		</>
	);
}
