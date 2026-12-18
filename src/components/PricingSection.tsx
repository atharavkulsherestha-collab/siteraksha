"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { UpgradeModal } from "@/components/UpgradeModal";
import { PricingSection3 } from "@/components/ui/pricing-section-3";

export function PricingSection() {
  const router = useRouter();
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean | null>(null);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getSession().then(({ data }) => {
      setIsLoggedIn(Boolean(data.session));
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsLoggedIn(Boolean(session));
    });
    return () => subscription.unsubscribe();
  }, []);

  const handleUpgradeClick = async () => {
    if (isLoggedIn) {
      setUpgradeOpen(true);
      return;
    }
    if (isLoggedIn === false) {
      router.push(`/login?next=${encodeURIComponent("/dashboard/billing?upgrade=true")}`);
      return;
    }
    const supabase = createClient();
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session) {
      router.push(`/login?next=${encodeURIComponent("/dashboard/billing?upgrade=true")}`);
      return;
    }
    setIsLoggedIn(true);
    setUpgradeOpen(true);
  };

  return (
    <>
      <PricingSection3 onUpgradeClick={handleUpgradeClick} />

      <UpgradeModal
        open={upgradeOpen}
        onClose={() => setUpgradeOpen(false)}
        redirectAfterLogin="/dashboard/billing?upgrade=true"
      />
    </>
  );
}
