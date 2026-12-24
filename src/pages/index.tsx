import { PageHead } from "@/components/PageHead";
import { VerbSearch } from "@/components/VerbSearch";
import { useSearchIndex } from "@/lib/useSearchIndex";


export default function Home() {
  const verbs = useSearchIndex();
  return (
    <>
      <PageHead
        title="LoshnLab - Yiddish Verb Conjugator"
        siteName={null}
        description="Free Yiddish verb conjugator with search by Yiddish, transliteration, or English. Explore conjugations, tenses, and examples."
        path="/"
      />
      <div className="mx-auto flex md:min-h-[75vh] min-h-[30vh] w-full max-w-3xl flex-col justify-center">
        <div className="space-y-6 text-center">
          <div className="space-y-1">
            <h1 className="">Yiddish Verbs</h1>
            <p className="text-m">Type a Yiddish word, transliteration, or English meaning.</p>
          </div>
        </div>
        <VerbSearch verbs={verbs} className="mt-6" />
      </div>
    </>
  );
}
