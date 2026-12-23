import { useMemo, useState } from 'react';
import { Play, Trash2 } from 'lucide-react';
import { computeStandings } from '../data/seed';
import { CricketState, Fixture } from '../types/cricket';

interface TournamentsViewProps {
  state: CricketState;
  onGenerateFixtures: (format: 'league' | 'knockout') => void;
  onClearFixtures: () => void;
  onStartFixture: (fixture: Fixture) => void;
}

export function TournamentsView({
  state,
  onGenerateFixtures,
  onClearFixtures,
  onStartFixture,
}: TournamentsViewProps) {
  const [format, setFormat] = useState<'league' | 'knockout'>('league');

  const standings = useMemo(
    () => computeStandings(state.teams, state.completedMatches),
    [state.teams, state.completedMatches]
  );

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11151d] p-5 sm:p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="font-display text-3xl font-extrabold text-slate-900 dark:text-amber-400">
            Tournaments, Fixtures & Points Table
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
            Automatically synced with all {state.teams.length} teams configured in Teams & Posters.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Fixture format"
            value={format}
            onChange={(e) => setFormat(e.target.value as 'league' | 'knockout')}
            className="h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#171c26] px-3 text-sm text-slate-900 dark:text-slate-100"
          >
            <option value="league">League (Round-Robin)</option>
            <option value="knockout">Knockout</option>
          </select>
          <button
            type="button"
            onClick={() => onGenerateFixtures(format)}
            className="gold-grad h-10 px-4 rounded-lg text-slate-950 font-bold text-sm whitespace-nowrap transition-transform active:scale-[0.98]"
          >
            Generate Fixtures
          </button>
        </div>
      </section>

      <div className="grid lg:grid-cols-2 gap-6 items-start">
        {/* Points Table */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11151d] p-5 sm:p-6 overflow-x-auto">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-amber-300">
              Points Table (NRR)
            </h3>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Sorted by Pts · Run Diff
            </span>
          </div>
          <table className="w-full text-sm text-left border-collapse">
            <thead>
              <tr className="text-xs font-semibold text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                <th className="py-2.5 pr-3">Team</th>
                <th className="py-2.5 px-2 text-right">P</th>
                <th className="py-2.5 px-2 text-right">W</th>
                <th className="py-2.5 px-2 text-right">L</th>
                <th className="py-2.5 px-2 text-right">Pts</th>
                <th className="py-2.5 pl-2 text-right">NRR</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
              {standings.map((row, idx) => (
                <tr
                  key={row.teamId}
                  className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <td className="py-3 pr-3 font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                    <span className="font-mono text-xs text-slate-400 mr-2 tabular-nums">
                      {idx + 1}
                    </span>
                    {row.name}
                  </td>
                  <td className="py-3 px-2 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                    {row.p}
                  </td>
                  <td className="py-3 px-2 text-right font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                    {row.w}
                  </td>
                  <td className="py-3 px-2 text-right font-mono tabular-nums text-rose-700 dark:text-rose-400">
                    {row.l}
                  </td>
                  <td className="py-3 px-2 text-right font-mono font-bold tabular-nums text-amber-700 dark:text-amber-400">
                    {row.pts}
                  </td>
                  <td className="py-3 pl-2 text-right font-mono tabular-nums text-slate-600 dark:text-slate-300">
                    {row.nrr}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        {/* Fixtures List */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11151d] p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-amber-300">
              Fixtures ({state.fixtures.length})
            </h3>
            {state.fixtures.length > 0 && (
              <button
                type="button"
                onClick={onClearFixtures}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear
              </button>
            )}
          </div>

          {state.fixtures.length === 0 ? (
            <div className="py-10 text-center space-y-3 border-t border-slate-100 dark:border-slate-800/80">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Click Generate Fixtures to build a round-robin or knockout schedule.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800/80 max-h-[420px] overflow-y-auto pr-1">
              {state.fixtures.map((fixture, idx) => {
                const isBye = fixture.b === 'BYE';
                return (
                  <div
                    key={fixture.id}
                    className="py-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                        M{idx + 1}: {fixture.a} vs {fixture.b}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {fixture.stage}
                      </div>
                    </div>
                    {!isBye && (
                      <button
                        type="button"
                        onClick={() => onStartFixture(fixture)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-800 dark:text-amber-300 hover:border-amber-500/60 transition-colors whitespace-nowrap shrink-0"
                      >
                        <Play className="w-3 h-3" />
                        Score
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
