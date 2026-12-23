import { RotateCcw, Save, Undo2 } from 'lucide-react';
import { formatOvers } from '../data/seed';
import { CricketState } from '../types/cricket';

interface ScoringViewProps {
  state: CricketState;
  onUpdateScoringMeta: (patch: {
    batTeamId?: string;
    bowlTeamId?: string;
    oversLimit?: number;
    target?: number | null;
  }) => void;
  onAddBall: (runs: number) => void;
  onAddExtra: (type: 'WD' | 'NB') => void;
  onAddWicket: () => void;
  onUndoBall: () => void;
  onResetInnings: () => void;
  onSaveMatch: () => void;
}

function ballBadgeClass(token: string): string {
  if (token === 'W') {
    return 'bg-rose-600 text-white border-rose-500';
  }
  if (token === '6') {
    return 'bg-emerald-600 text-white border-emerald-500';
  }
  if (token === '4') {
    return 'bg-sky-600 text-white border-sky-500';
  }
  if (token === 'WD' || token === 'NB') {
    return 'bg-amber-500/20 text-amber-800 dark:text-amber-300 border-amber-500/40';
  }
  return 'bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-slate-100 border-slate-300 dark:border-slate-700';
}

export function ScoringView({
  state,
  onUpdateScoringMeta,
  onAddBall,
  onAddExtra,
  onAddWicket,
  onUndoBall,
  onResetInnings,
  onSaveMatch,
}: ScoringViewProps) {
  const s = state.scoring;
  const batTeam = state.teams.find((t) => t.id === s.batTeamId);
  const bowlTeam = state.teams.find((t) => t.id === s.bowlTeamId);

  const overs = formatOvers(s.balls);
  const crr = s.balls > 0 ? ((s.runs / s.balls) * 6).toFixed(2) : '0.00';
  const totalBallsLimit = Math.max(1, s.oversLimit) * 6;
  const ballsLeft = Math.max(0, totalBallsLimit - s.balls);
  const runsNeeded = s.target ? Math.max(0, s.target - s.runs) : null;
  const rrr =
    s.target && runsNeeded !== null && runsNeeded > 0 && ballsLeft > 0
      ? ((runsNeeded / ballsLeft) * 6).toFixed(2)
      : null;
  const targetChased = s.target !== null && s.runs >= s.target;
  const inningsEnded = s.balls >= totalBallsLimit || s.wickets >= 10 || targetChased;

  const recentBalls = s.timeline.slice(-18);

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11151d] p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-3xl font-extrabold text-slate-900 dark:text-amber-400">
            Live Ball-by-Ball Scoring
          </h2>
          <button
            type="button"
            onClick={onResetInnings}
            className="inline-flex items-center gap-1.5 px-3 h-9 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:border-amber-500/60 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Clear Innings
          </button>
        </div>

        {/* Match Setup Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-sm">
          <label className="space-y-1">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Batting Team
            </span>
            <select
              value={s.batTeamId}
              onChange={(e) => onUpdateScoringMeta({ batTeamId: e.target.value })}
              className="w-full h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#171c26] px-3 text-slate-900 dark:text-slate-100"
            >
              {state.teams.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Bowling Team
            </span>
            <select
              value={s.bowlTeamId}
              onChange={(e) => onUpdateScoringMeta({ bowlTeamId: e.target.value })}
              className="w-full h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#171c26] px-3 text-slate-900 dark:text-slate-100"
            >
              {state.teams.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Overs Limit
            </span>
            <input
              type="number"
              min={1}
              max={50}
              value={s.oversLimit}
              onChange={(e) =>
                onUpdateScoringMeta({
                  oversLimit: Math.max(1, Math.min(50, Number(e.target.value) || 10)),
                })
              }
              className="w-full h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#171c26] px-3 font-mono tabular-nums text-slate-900 dark:text-slate-100"
            />
          </label>

          <label className="space-y-1">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Target (optional)
            </span>
            <input
              type="number"
              min={1}
              placeholder="e.g. 96"
              value={s.target ?? ''}
              onChange={(e) => {
                const raw = e.target.value;
                onUpdateScoringMeta({
                  target: raw ? Math.max(1, Number(raw)) : null,
                });
              }}
              className="w-full h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#171c26] px-3 font-mono tabular-nums text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
            />
          </label>
        </div>

        {/* High-Contrast Scoreboard */}
        <div className="rounded-xl bg-slate-950 border border-amber-500/35 p-5 sm:p-6 text-white">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
            <div>
              <div className="text-sm font-semibold text-amber-300">
                {batTeam?.name ?? 'Batting'} vs {bowlTeam?.name ?? 'Bowling'}
              </div>
              <div className="flex items-baseline gap-3 mt-1">
                <span className="font-display text-6xl sm:text-7xl font-extrabold tracking-tight leading-none tabular-nums">
                  {s.runs}/{s.wickets}
                </span>
                <span className="font-mono text-lg text-slate-300 tabular-nums">
                  ({overs} / {s.oversLimit} ov)
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-xs font-mono text-slate-300 tabular-nums">
                <span>CRR: {crr}</span>
                {s.target !== null && (
                  <>
                    <span>·</span>
                    <span>Target: {s.target}</span>
                    {targetChased ? (
                      <span className="text-emerald-400 font-semibold">
                        · Target reached
                      </span>
                    ) : (
                      <span>
                        · Need {runsNeeded} off {ballsLeft} balls
                        {rrr ? ` (RRR ${rrr})` : ''}
                      </span>
                    )}
                  </>
                )}
              </div>
            </div>

            <div className="space-y-2 lg:text-right">
              <div className="text-xs text-slate-400">Recent deliveries</div>
              <div className="flex flex-wrap lg:justify-end gap-1.5 min-h-[32px]">
                {recentBalls.length === 0 ? (
                  <span className="text-xs text-slate-500">No balls bowled yet</span>
                ) : (
                  recentBalls.map((token, idx) => (
                    <span
                      key={`${token}-${idx}`}
                      className={`inline-flex items-center justify-center min-w-[30px] h-8 px-1.5 rounded-md border font-mono text-xs font-bold ${ballBadgeClass(token)}`}
                    >
                      {token}
                    </span>
                  ))
                )}
              </div>
            </div>
          </div>

          {inningsEnded && (
            <div className="mt-4 pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-300">
              <span>
                {targetChased
                  ? `${batTeam?.name ?? 'Batting team'} chased the target.`
                  : s.wickets >= 10
                    ? 'All out — 10 wickets fallen.'
                    : `Innings overs complete (${s.oversLimit} ov).`}
              </span>
              <button
                type="button"
                onClick={onSaveMatch}
                className="gold-grad px-3.5 py-1.5 rounded-lg text-slate-950 font-bold"
              >
                Save Match Now
              </button>
            </div>
          )}
        </div>

        {/* Tactile Scoring Keypad */}
        <div className="flex flex-wrap items-center gap-2.5">
          {[0, 1, 2, 3].map((run) => (
            <button
              key={run}
              type="button"
              onClick={() => onAddBall(run)}
              className="min-w-[54px] h-12 px-4 rounded-xl bg-slate-100 dark:bg-[#171c26] hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 font-display text-2xl font-bold text-slate-900 dark:text-white transition-transform active:scale-95"
            >
              {run}
            </button>
          ))}
          <button
            type="button"
            onClick={() => onAddBall(4)}
            className="min-w-[54px] h-12 px-4 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/40 font-display text-2xl font-bold text-sky-800 dark:text-sky-300 transition-transform active:scale-95"
          >
            4
          </button>
          <button
            type="button"
            onClick={() => onAddBall(6)}
            className="min-w-[54px] h-12 px-4 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 font-display text-2xl font-bold text-emerald-800 dark:text-emerald-300 transition-transform active:scale-95"
          >
            6
          </button>

          <button
            type="button"
            onClick={() => onAddExtra('WD')}
            className="h-12 px-4 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-900 dark:text-amber-300 font-bold text-sm transition-transform active:scale-95"
          >
            Wide
          </button>
          <button
            type="button"
            onClick={() => onAddExtra('NB')}
            className="h-12 px-4 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-900 dark:text-amber-300 font-bold text-sm transition-transform active:scale-95"
          >
            No-Ball
          </button>
          <button
            type="button"
            onClick={onAddWicket}
            className="h-12 px-5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-sm transition-transform active:scale-95"
          >
            Wicket
          </button>

          <div className="flex-1" />

          <button
            type="button"
            onClick={onUndoBall}
            disabled={s.history.length === 0}
            className="inline-flex items-center gap-1.5 h-12 px-4 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 font-semibold text-sm hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            <Undo2 className="w-4 h-4" />
            Undo
          </button>
          <button
            type="button"
            onClick={onSaveMatch}
            className="gold-grad inline-flex items-center gap-1.5 h-12 px-5 rounded-xl text-slate-950 font-bold text-sm transition-transform active:scale-[0.98]"
          >
            <Save className="w-4 h-4" />
            Save Match
          </button>
        </div>
      </section>

      {/* Live Commentary Preview */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11151d] p-5 sm:p-6">
        <h3 className="text-base font-bold text-slate-900 dark:text-amber-300 mb-3">
          Latest Commentary
        </h3>
        {s.commentary.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Deliveries logged above will appear here in real time.
          </p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800/80 max-h-56 overflow-y-auto">
            {s.commentary.slice(0, 12).map((line, idx) => (
              <div
                key={`${idx}-${line}`}
                className="py-2.5 text-sm text-slate-800 dark:text-slate-200 font-mono"
              >
                {line}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
