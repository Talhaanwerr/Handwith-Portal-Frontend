"use client";

import { use } from "react";
import { GameTitleView } from "@/features/library/components/title/GameTitleView";

type Props = { params: Promise<{ id: string }> };

export default function GameTitleDetailPage({ params }: Props) {
  const { id } = use(params);
  return <GameTitleView id={id} />;
}
