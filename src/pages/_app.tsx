import "@/styles/globals.css";
import type { AppProps } from "next/app";
import Script from "next/script";
import { useRouter } from "next/router";
import { useCallback, useEffect, useRef, useState } from "react";
import { Layout } from "@/components/Layout";
import Link from "next/link";
import { Noto_Sans_Hebrew } from "next/font/google";

const notoSansHebrew = Noto_Sans_Hebrew({
  subsets: ["hebrew"],
  weight: ["400", "600", "700"],
  variable: "--font-yiddish",
});

type IdentityStatus = "idle" | "error";

interface NetlifyIdentityWidget {
  init?: () => void;
  on?: (event: string, callback: () => void) => void;
}

declare global {
  interface Window {
    netlifyIdentity?: NetlifyIdentityWidget;
  }
}

export default function App({ Component, pageProps }: AppProps) {
  const router = useRouter();
  const [identityStatus, setIdentityStatus] = useState<IdentityStatus>("idle");
  const handlersAttachedRef = useRef(false);

  const asPath = router.isReady ? router.asPath : "";
  const hasToken =
    asPath.includes("#confirmation_token=") ||
    asPath.includes("#invite_token=") ||
    asPath.includes("#recovery_token=");

  const enableAnalytics = process.env.NEXT_PUBLIC_ENABLE_ANALYTICS === "true";
  const shouldTrackPage = !asPath.startsWith("/admin");

  const attachIdentityHandlers = useCallback(() => {
    if (handlersAttachedRef.current) return;

    const identity = window.netlifyIdentity;
    if (!identity?.on || !identity?.init) return;

    handlersAttachedRef.current = true;

    identity.on("login", () => {
      // Remove sensitive token hash from the URL
      window.history.replaceState(
        null,
        "",
        window.location.pathname + window.location.search
      );
      // /admin/ is a static HTML rewrite (Decap CMS), so a full browser navigation is required
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign("/admin/");
    });

    identity.on("error", () => {
      setIdentityStatus("error");
    });
  }, []);

  const initIdentityIfPresent = useCallback(() => {
    const identity = window.netlifyIdentity;
    if (!identity?.init) return;

    identity.init();
    attachIdentityHandlers();
  }, [attachIdentityHandlers]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!hasToken) return;

    // No setState here: just kick Identity so it can process the token in the URL hash.
    initIdentityIfPresent();
  }, [hasToken, initIdentityIfPresent]);

  const showConfirmingOverlay = hasToken && identityStatus !== "error";

  return (
    <>
      {hasToken && (
        <Script
          src="https://identity.netlify.com/v1/netlify-identity-widget.js"
          strategy="afterInteractive"
          onLoad={() => {
            if (typeof window === "undefined") return;
            initIdentityIfPresent();
          }}
        />
      )}

      {enableAnalytics && shouldTrackPage && (
        <Script
          data-goatcounter="https://adamgoldstone.goatcounter.com/count"
          src="https://gc.zgo.at/count.js"
          strategy="afterInteractive"
        />
      )}

      {showConfirmingOverlay && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.6)",
            color: "white",
            display: "grid",
            placeItems: "center",
            zIndex: 9999,
            padding: 24,
            textAlign: "center",
          }}
        >
          <div>
            <div style={{ fontSize: 18, fontWeight: 600 }}>
              Confirming your email…
            </div>
            <div style={{ marginTop: 8, opacity: 0.85 }}>
              If successful, you’ll be redirected to the admin area.
            </div>
          </div>
        </div>
      )}

      {identityStatus === "error" && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.6)",
            color: "white",
            display: "grid",
            placeItems: "center",
            zIndex: 9999,
            padding: 24,
            textAlign: "center",
          }}
        >
          <div>
            <div style={{ fontSize: 18, fontWeight: 600 }}>
              Couldn’t confirm automatically
            </div>
            <div style={{ marginTop: 8, opacity: 0.85 }}>
              Go to{" "}
              <Link href="/admin/" style={{ textDecoration: "underline" }}>
                /admin
              </Link>{" "}
              and click “Log in”.
            </div>
          </div>
        </div>
      )}

      <div className={notoSansHebrew.variable}>
        <Layout>
          <Component {...pageProps} />
        </Layout>
      </div>
    </>
  );
}
