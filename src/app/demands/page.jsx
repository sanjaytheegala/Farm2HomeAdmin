"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/**
 * @fileOverview Decommissioned Demands Page.
 * This route has been removed from the administrative workstation and redirects to the dashboard.
 */
export default function DemandsPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/");
  }, [router]);

  return null;
}