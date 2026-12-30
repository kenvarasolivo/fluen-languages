export type Memory = { due: number; level: number };
export type Journal = {
  cards: Record<string, Memory>;
  finished: string[];
  resume?: { id: string; step: number; helped: boolean };
};

export function schedule(previous: Memory | undefined, helped: boolean, now: number): Memory {
  const days = [0, 1, 3, 7, 14, 30];
  if (!helped && previous && previous.due > now) return previous;
  const level = helped ? 0 : Math.min((previous?.level ?? 0) + 1, days.length - 1);
  const due = new Date(now);
  if (helped) due.setMinutes(due.getMinutes() + 10);
  else {
    due.setDate(due.getDate() + days[level]);
    due.setHours(0, 0, 0, 0);
  }
  return { level, due: due.getTime() };
}
