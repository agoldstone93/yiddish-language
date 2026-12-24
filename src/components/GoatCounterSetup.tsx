import { useEffect, useState } from "react";
import { useRouter } from "next/router";

interface GoatCounterConfig {
  className?: string;
  customPath?: string;
}

export function GoatCounterSetup({
  className,
  customPath,
}: GoatCounterConfig = {}) {
  const router = useRouter();
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    if (process.env.NEXT_PUBLIC_ENABLE_ANALYTICS !== "true") {
      return;
    }

    const controller = new AbortController();
    const path = customPath || window.location.pathname || "/";
    const url = "/counter/" + encodeURIComponent(path) + ".json";

    fetch(url, { signal: controller.signal })
      .then((response) => {
        if (response.status === 404) {
          return { count: 0 };
        }
        if (!response.ok) {
          throw new Error(`GoatCounter fetch failed: ${response.status}`);
        }
        return response.json();
      })
      .then((data: { count?: string | number }) => {
        const rawCount = Number(String(data.count ?? 0).replace(/,/g, ""));
        setCount(Number.isFinite(rawCount) ? rawCount : 0);
      })
      .catch((err) => {
        if (controller.signal.aborted) {
          return;
        }
        console.error(err);
      });

    return () => {
      controller.abort();
    };
  }, [customPath, router.asPath]);

  if (count === null) {
    return null;
  }

  return (
    <>
      <p className="text-xs">Page visits:</p>
      <div id="goatcounter-page-views" className={className}>
        {String(count).padStart(6, "0")}
      </div>
    </>
  );
}