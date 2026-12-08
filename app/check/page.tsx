import { Suspense } from "react";
import CheckFlow from "@/components/CheckFlow";

export default function CheckPage() {
  return (
    <Suspense fallback={<div className="flex-1" />}>
      <CheckFlow />
    </Suspense>
  );
}
