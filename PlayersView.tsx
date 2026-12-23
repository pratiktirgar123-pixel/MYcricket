import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { ROLES, formatINR } from '../data/seed';
import { CricketState, PlayerRole, PlayerStatus } from '../types/cricket';

interface PlayersViewProps {
  state: CricketState;
}

export function PlayersView({ state }: PlayersViewProps) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | PlayerStatus>('ALL');
  const [roleFilter, setRoleFilter] = useState<'ALL' | PlayerRole>('ALL');

  const teamById = useMemo(() => {
    const map = new Map<string, string>();
    state.teams.forEach((t) => map.set(t.id, t.name));
    return map;
  }, [state.teams]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.players.filter((p) => {
      if (statusFilter !== 'ALL' && p.status !== statusFilter) return false;
      if (roleFilter !== 'ALL' && p.role !== roleFilter) return false;
      if (!q) return true;
      const teamName = p.teamId ? (teamById.get(p.teamId) ?? '').toLowerCase() : '';
      return (
        p.name.toLowerCase().includes(q) ||
        p.role.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        teamName.includes(q)
      );
    });
  }, [state.players, query, statusFilter, roleFilter, teamById]);

  const statusTabs: { id: 'ALL' | PlayerStatus; label: string }[] = [
    { id: 'ALL', label: 'All' },
    { id: 'PENDING', label: 'Pending' },
    { id: 'SOLD', label: 'Sold' },
    { id: 'UNSOLD', label: 'Unsold' },
  ];

  return (
    <div className="space-y-5">
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-extrabold text-slate-900 dark:text-amber-400">
            Player Profiles & Auction Pool
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5 tabular-nums">
            Showing {filtered.length} of {state.players.length} players
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search player, role, or team..."
              aria-label="Search players"
              className="h-10 pl-9 pr-3 w-64 max-w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#11151d] text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
            />
          </div>

          <select
            aria-label="Filter by role"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value as 'ALL' | PlayerRole)}
            className="h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#11151d] px-3 text-sm text-slate-900 dark:text-slate-100"
          >
            <option value="ALL">All Roles</option>
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Segmented Status Filter */}
      <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-[#11151d] border border-slate-200 dark:border-slate-800">
        {statusTabs.map((tab) => {
          const active = statusFilter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                active
                  ? 'bg-white dark:bg-amber-500 text-slate-950 shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11151d] p-10 text-center space-y-2">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            No players match your current filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setStatusFilter('ALL');
              setRoleFilter('ALL');
            }}
            className="text-xs font-semibold text-amber-700 dark:text-amber-400 hover:underline"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {filtered.map((player) => {
            const teamName = player.teamId ? teamById.get(player.teamId) : null;
            const statusClass =
              player.status === 'SOLD'
                ? 'text-emerald-700 dark:text-emerald-400'
                : player.status === 'UNSOLD'
                  ? 'text-amber-700 dark:text-amber-400'
                  : 'text-slate-500 dark:text-slate-400';

            return (
              <article
                key={player.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11151d] p-4 flex flex-col justify-between gap-2"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs text-amber-700 dark:text-amber-300 font-medium">
                      {player.role}
                    </span>
                    <span className="font-mono text-xs text-slate-400">{player.id}</span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white mt-1 truncate">
                    {player.name}
                  </h3>
                </div>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800/70 space-y-1 text-xs">
                  <div className="flex items-center justify-between font-mono tabular-nums text-slate-600 dark:text-slate-300">
                    <span>Base {formatINR(player.basePrice)}</span>
                    <span>
                      {player.runs}r · {player.wickets}w
                    </span>
                  </div>
                  <div className={`font-semibold truncate ${statusClass}`}>
                    {player.status === 'SOLD'
                      ? `SOLD: ${teamName ?? 'Team'} (${formatINR(player.soldPrice)})`
                      : player.status}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
