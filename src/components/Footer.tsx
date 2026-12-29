import Link from "next/link";
import { Kode_Mono } from 'next/font/google';
import { GoatCounterSetup } from "./GoatCounterSetup";

const kodeMono = Kode_Mono({
  weight: '400',
  subsets: ['latin'],
  preload: false,
  display: 'swap',
});

export function Footer({
  href = "https://ko-fi.com/loshnlab",
  label = "Donate to running costs",
}: {
  href?: string;
  label?: string;
}) {
  return (
    <footer className="text-center">
      <GoatCounterSetup
        className={`${kodeMono.className} text-lg text-green-700 dark:text-green-500`}
      />
      <div className="mx-auto max-w-5xl px-4 py-2 text-sm flex justify-center">
        <Link
          href={href}
          className="app-link"
          target="_blank"
          rel="noopener noreferrer"
        >
          {label}
        </Link>
      </div>
    </footer>
  );
}