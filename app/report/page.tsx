import { Suspense } from "react";
import ReportView from "@/components/ReportView";

export default function ReportPage() {
  return (
    <Suspense fallback={<div className="flex-1" />}>
      <ReportView />
    </Suspense>
  );
}
