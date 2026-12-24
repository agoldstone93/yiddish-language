import { Html, Head, Main, NextScript } from "next/document";
import Script from "next/script";

export default function Document() {
  const allowLocalAnalytics =
    process.env.NEXT_PUBLIC_ENABLE_ANALYTICS === "true" &&
    process.env.NODE_ENV !== "production";

  return (
    <Html lang="en">
      <Head>
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#111827" />
        <link rel="apple-touch-icon" href="/icons/icon-192.png" />
        <meta property="og:image" content="https://loshnlab.com/icons/opengraph-img.png" />
        <meta property="og:type" content="website" />
      </Head>
      <body className="antialiased">
        <Main />
        <NextScript />
        {allowLocalAnalytics && (
          <Script id="goatcounter-allow-local" strategy="beforeInteractive">
            {"window.goatcounter = window.goatcounter || {}; window.goatcounter.allow_local = true;"}
          </Script>
        )}
      </body>
    </Html>
  );
}