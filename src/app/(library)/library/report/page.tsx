"use client";

import { MonthlyReportPanel } from "@/features/library/MonthlyReportPanel";

export default function LibraryReportPage() {
  return (
    <div>
      <h1 className="sr-only">Monthly report</h1>
      <MonthlyReportPanel />
    </div>
  );
}
