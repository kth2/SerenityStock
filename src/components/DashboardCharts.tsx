import { MentionFrequencyChart, TopTickersChart } from "@/components/Charts";
import type { MentionsData } from "@/types";

/** Loaded on demand so the charting library is not part of the first load. */
export default function DashboardCharts({ data, onSelect }: { data: MentionsData; onSelect: (t: string) => void }) {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <MentionFrequencyChart data={data} />
      <TopTickersChart data={data} onSelect={onSelect} />
    </div>
  );
}
