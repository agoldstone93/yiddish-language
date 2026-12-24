import Head from "next/head";
import StaticPageLayout from "@/components/StaticPageLayout";
import { getAllCategories, getCategory } from "@/lib/categories";
import { getVerb } from "@/lib/verbs";
import { GetStaticPaths, GetStaticProps } from "next";
import { usePathname } from 'next/navigation'

type CategoryPageProps = {
	category: {
		name: string;
		content: string;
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
			category: {
				name: category.name,
				content: category.content,
				exampleHref,
				exampleText: exampleLabel,
			},
		},
	};
};

export default function CategoryPage({ category }: CategoryPageProps) {
	return (
		<>
			<Head>
				<title>{`${category.name} - LoshnLab`}</title>
				<meta name="description" content={`Learn about ${category.name} in Yiddish - conjugation guide with examples`} />
				<meta property="og:title" content={`LoshnLab - ${category.name}`} />
				<meta property="og:description" content={`Learn about ${category.name} in Yiddish - conjugation guide with examples`} />
				<meta property="og:url" content={`https://loshnlab.com${usePathname()}`} />
			</Head>
			<StaticPageLayout
				title={category.name}
				content={category.content}
				exampleHref={category.exampleHref}
				exampleText={category.exampleText}
			/>
		</>
	);
}
