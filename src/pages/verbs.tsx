import Link from 'next/link';
import { InferGetStaticPropsType } from 'next';
import { PageHead } from '@/components/PageHead';
import { getAllVerbs } from '@/lib/verbs';
import { formatVerbMeanings } from '@/lib/verbSenses';

type VerbListItem = {
  id: string;
  yiddish: string;
  meanings: string;
};

export const getStaticProps = async () => {
  const verbs: VerbListItem[] = getAllVerbs()
    .sort((a, b) => a.lemma.yiddish.localeCompare(b.lemma.yiddish, 'yi'))
    .map((verb) => ({
      id: verb.id,
      yiddish: verb.lemma.yiddish,
      meanings: formatVerbMeanings(verb.senses),
    }));

  return { props: { verbs } };
};

export default function VerbsPage({ verbs }: InferGetStaticPropsType<typeof getStaticProps>) {
  const normalizeLetter = (raw: string) => {
    if (raw === 'װ') return 'ו'; // treat װ as same bucket as ו
    return raw;
  };

  const grouped = verbs.reduce<Record<string, VerbListItem[]>>((acc, verb) => {
    const firstChar = verb.yiddish?.trim()?.charAt(0) || '#';
    const letter = normalizeLetter(firstChar);
    if (!acc[letter]) acc[letter] = [];
    acc[letter].push(verb);
    return acc;
  }, {});

  const letters = Object.keys(grouped).sort((a, b) => a.localeCompare(b, 'yi'));

  return (
    <>
      <PageHead
        title="All Yiddish Verbs"
        description="Browse all Yiddish verbs in the LoshnLab conjugator."
        path="/verbs"
      />

      <div className="page-shell space-y-4">
        <h1>List of all {verbs.length} verbs</h1>

        <nav
          aria-label="Jump to letter"
          dir="rtl"
          className="w-full flex flex-wrap justify-start gap-5 text-xl"
        >
          {letters.map(letter => (
            <a
              key={letter}
              href={`#letter-${encodeURIComponent(letter)}`}
              className="underline underline-offset-2 hover:no-underline"
            >
              {letter}
            </a>
          ))}
        </nav>

        <div className="space-y-8">
          {letters.map(letter => (
            <section
              key={letter}
              id={`letter-${encodeURIComponent(letter)}`}
              className="space-y-3 scroll-mt-24"
            >
              <h2 dir="rtl" className="text-2xl font-bold justify-start border-b">{letter}</h2>
              <ul className="space-y-2">
                {grouped[letter].map(verb => (
                  <li key={verb.id} className="group">
                    <Link
                      href={`/verbs/${verb.id}`}
                      className="text-lg font-semibold underline underline-offset-2 hover:no-underline flex justify-between"
                    >
                      <span>{verb.meanings}</span>
                      <span>{verb.yiddish}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </>
  );
}