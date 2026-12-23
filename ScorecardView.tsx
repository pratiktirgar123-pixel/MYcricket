import { Trash2 } from 'lucide-react';
import { CricketState, TabId } from '../types/cricket';

interface ScorecardViewProps {
  state: CricketState;
  onClearCommentary: () => void;
  onNavigate: (tab: TabId) => void;
}

export function ScorecardView({
  state,
  onClearCommentary,
  onNavigate,
}: ScorecardViewProps) {
  const { commentary } = state.scoring;
  const completed = [...state.completedMatches].reverse();

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11151d] p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="font-display text-3xl font-extrabold text-slate-900 dark:text-amber-400">
              Live Match View & Commentary
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {commentary.length} recorded deliveries
            </p>
          </div>
          {commentary.length > 0 && (
            <button
              type="button"
              onClick={onClearCommentary}
              className="inline-flex items-center gap-1.5 px-3 h-9 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear Feed
            </button>
          )}
        </div>

        {commentary.length === 0 ? (
          <div className="py-10 text-center space-y-3 border-t border-slate-100 dark:border-slate-800/80">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              No balls bowled yet. Head to Scoring to log ball-by-ball commentary.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('scoring')}
              className="gold-grad px-4 py-2 rounded-lg text-slate-950 text-xs font-bold"
            >
              Open Live Scoring
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800/80 max-h-96 overflow-y-auto pr-1">
            {commentary.map((entry, idx) => (
              <div
                key={`${idx}-${entry}`}
                className="py-2.5 text-sm font-mono text-slate-800 dark:text-slate-200"
              >
                {entry}
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11151d] p-5 sm:p-6">
        <h3 className="text-base font-bold text-slate-900 dark:text-amber-300 mb-4">
          Completed Matches ({completed.length})
        </h3>
        {completed.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400 py-4 border-t border-slate-100 dark:border-slate-800/80">
            No completed matches saved yet.
          </p>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {completed.map((match) => {
              const batWon = match.target !== null && match.runs >= match.target;
              const resultLabel =
                match.target !== null
                  ? batWon
                    ? `${match.batTeam} won (chased ${match.target})`
                    : `${match.bowlTeam} won (defended ${match.target})`
                  : 'First innings recorded';

              return (
                <div
                  key={match.id}
                  className="p-4 rounded-xl bg-slate-50 dark:bg-[#171c26] border border-slate-200/80 dark:border-slate-800"
                >
                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {resultLabel}
                  </div>
                  <div className="font-bold text-slate-900 dark:text-amber-300 mt-1">
                    {match.batTeam} vs {match.bowlTeam}
                  </div>
                  <div className="font-mono text-lg font-bold text-slate-900 dark:text-white mt-1 tabular-nums">
                    {match.runs}/{match.wickets}{' '}
                    <span className="text-sm font-normal text-slate-500 dark:text-slate-400">
                      ({match.overs} ov)
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
