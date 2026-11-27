"use client";

import { useEffect, useState } from "react";
import { platformRequest } from "@/lib/platform-client";

export function useMembership() {
  const [features, setFeatures] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    platformRequest<{features: {code:string; enabled:boolean}[]}>("/api/platform/subscriptions/entitlements")
      .then(result => { if (active) setFeatures(result.features.filter(f => f.enabled).map(f => f.code)); })
      .catch(e => { if (active) setError(e.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);
  return { can: (code:string) => features.includes(code), loading, error };
}
