import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Inspector } from "@/components/inspector";
import { hostOf } from "@/lib/api";
import { AppShell } from "@/components/site/app-shell";

type Props = { searchParams: Promise<{ url?: string }> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { url } = await searchParams;
  if (!url) return {};
  const host = hostOf(url);
  return {
    title: `Fonts and colours of ${host}`,
    description: `See the fonts, type scale, colour palette and logos used on ${host}.`,
  };
}

export default async function InspectPage({ searchParams }: Props) {
  const { url } = await searchParams;
  if (!url) redirect("/");
  return (
    <AppShell>
      <Inspector key={url} url={url} mode="full" />
    </AppShell>
  );
}
