"use client";

import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { GameTitleForm } from "@/features/super-admin/library/GameTitleForm";

export default function NewGameTitlePage() {
  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/super-admin/library/titles"
          className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800"
        >
          <ChevronLeft className="h-4 w-4" />
          Back to game titles
        </Link>
        <PageHeader
          title="New game title"
          description="Create a shelf title. You will add lessons after saving."
        />
      </div>

      <GameTitleForm mode="create" />
    </div>
  );
}
