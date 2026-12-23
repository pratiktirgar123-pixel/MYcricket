import { ArrowRight, CalendarDays, Gavel, Radio, ShieldPlus } from 'lucide-react';
import { formatOvers } from '../data/seed';
import { CricketState, TabId } from '../types/cricket';

interface HomeViewProps {
  state: CricketState;
  onNavigate: (tab: TabId) => void;
}

export function HomeView({ state, onNavigate }: HomeViewProps) {
  const soldCount = state.players.filter((p) => p.status === 'SOLD').length;
  const unsoldCount = state.players.filter((p) => p.status === 'UNSOLD').length;
  const topBatters = [...state.players].sort((a, b) => b.runs - a.runs).slice(0, 3);
  const topBowlers = [...state.players].sort((a, b) => b.wickets - a.wickets).slice(0, 3);

  const batTeam = state.teams.find((t) => t.id === state.scoring.batTeamId);
  const bowlTeam = state.teams.find((t) => t.id === state.scoring.bowlTeamId);
  const hasLiveInnings = state.scoring.balls > 0 || state.scoring.runs > 0;
  const recentMatches = [...state.completedMatches].reverse().slice(0, 4);

  const kpis = [
    {
      label: 'Registered Teams',
      value: state.teams.length,
      detail: 'Unlimited capacity',
    },
    {
      label: 'Auction Pool',
      value: state.players.length,
      detail: `${state.players.length - soldCount - unsoldCount} pending`,
    },
    {
      label: 'Players Sold',
      value: soldCount,
      detail: `${unsoldCount} unsold`,
    },
    {
      label: 'Matches Played',
      value: state.completedMatches.length,
      detail: `${state.fixtures.length} scheduled`,
    },
  ];

  const quickActions: {
    tab: TabId;
    title: string;
    subtitle: string;
    icon: typeof Gavel;
  }[] = [
    {
      tab: 'auction',
      title: 'Live Player Auction',
      subtitle: 'Purse guards & undo stack',
      icon: Gavel,
    },
    {
      tab: 'scoring',
      title: 'Ball-by-Ball Scoring',
      subtitle: 'Live CRR, extras & timeline',
      icon: Radio,
    },
    {
      tab: 'teams',
      title: 'Teams & Squad Posters',
      subtitle: 'Add teams & export PNG',
      icon: ShieldPlus,
    },
    {
      tab: 'tournaments',
      title: 'Generate Fixtures',
      subtitle: 'Round-robin or knockout',
      icon: CalendarDays,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Compact Broadcast Hero Banner */}
      <section className="rounded-2xl border border-slate-200 dark:border-amber-500/25 bg-white dark:bg-[#11151d] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-semibold tracking-wider text-amber-700 dark:text-amber-400">
            Tournament Operations · Auction · Scoring · Poster Studio
          </p>
          <h1
            className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.02]"
            style={{ textWrap: 'balance' }}
          >
            Run Your Cricket Tournament From One Desk
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
            Manage unlimited franchises, run live bidding with automatic max-bid purse protection,
            track ball-by-ball scoring with NRR standings, and download metallic gold squad posters.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('auction')}
            className="gold-grad inline-flex items-center gap-2 px-5 py-3 rounded-xl text-slate-950 font-bold text-sm whitespace-nowrap transition-transform active:scale-[0.98]"
          >
            Start Auction
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('scoring')}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 font-semibold text-sm hover:border-amber-500/60 transition-colors whitespace-nowrap"
          >
            Open Live Scorer
          </button>
        </div>
      </section>

      {/* Full-Width 4-Column KPI Row */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11151d] p-5"
          >
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {item.label}
            </div>
            <div className="font-display text-4xl font-extrabold text-amber-700 dark:text-amber-400 mt-1 tabular-nums">
              {item.value}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
              {item.detail}
            </div>
          </div>
        ))}
      </section>

      {/* Quick Actions & Leaderboards */}
      <div className="grid lg:grid-cols-2 gap-6 items-stretch">
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11151d] p-6 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-amber-400">
              Quick Actions
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">4 workflows</span>
          </div>
          <div className="grid sm:grid-cols-2 gap-3 flex-1">
            {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <button
                  key={action.tab}
                  type="button"
                  onClick={() => onNavigate(action.tab)}
                  className="group flex flex-col justify-between p-4 rounded-xl bg-slate-50 dark:bg-[#171c26] hover:bg-amber-50 dark:hover:bg-amber-500/10 border border-slate-200/80 dark:border-slate-800 hover:border-amber-500/50 text-left transition-colors min-h-[104px]"
                >
                  <Icon className="w-5 h-5 text-amber-700 dark:text-amber-400" />
                  <div className="mt-3">
                    <div className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-amber-800 dark:group-hover:text-amber-300 transition-colors">
                      {action.title}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {action.subtitle}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11151d] p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-amber-400">
              Season Leaderboards
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('players')}
              className="text-xs font-semibold text-amber-700 dark:text-amber-400 hover:underline whitespace-nowrap"
            >
              View all players
            </button>
          </div>

          <div className="space-y-5">
            <div>
              <div className="text-xs font-semibold text-amber-700 dark:text-amber-300 mb-2">
                Orange Cap · Most Runs
              </div>
              <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {topBatters.map((p, idx) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between py-2.5 text-sm"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="font-mono text-xs text-slate-400 w-4 tabular-nums">
                        {idx + 1}.
                      </span>
                      <span className="font-medium text-slate-900 dark:text-slate-100 truncate">
                        {p.name}
                      </span>
                      <span className="hidden sm:inline text-xs text-slate-500 dark:text-slate-400">
                        · {p.role}
                      </span>
                    </div>
                    <span className="font-mono font-bold text-amber-700 dark:text-amber-400 tabular-nums shrink-0 ml-3">
                      {p.runs} runs
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="text-xs font-semibold text-indigo-700 dark:text-indigo-300 mb-2">
                Purple Cap · Most Wickets
              </div>
              <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {topBowlers.map((p, idx) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between py-2.5 text-sm"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="font-mono text-xs text-slate-400 w-4 tabular-nums">
                        {idx + 1}.
                      </span>
                      <span className="font-medium text-slate-900 dark:text-slate-100 truncate">
                        {p.name}
                      </span>
                      <span className="hidden sm:inline text-xs text-slate-500 dark:text-slate-400">
                        · {p.role}
                      </span>
                    </div>
                    <span className="font-mono font-bold text-indigo-700 dark:text-indigo-300 tabular-nums shrink-0 ml-3">
                      {p.wickets} wkts
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Live & Recent Matches */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11151d] p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-amber-400">
            Recent & Live Matches
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('scorecard')}
            className="text-xs font-semibold text-amber-700 dark:text-amber-400 hover:underline whitespace-nowrap"
          >
            Open scorecard
          </button>
        </div>

        {!hasLiveInnings && recentMatches.length === 0 ? (
          <div className="py-8 text-center space-y-3 border-t border-slate-100 dark:border-slate-800/80">
            <p className="text-sm text-slate-600 dark:text-slate-400">
              No completed matches yet. Start ball-by-ball scoring to record your first result.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('scoring')}
              className="gold-grad px-4 py-2 rounded-lg text-slate-950 text-xs font-bold"
            >
              Start First Match
            </button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {hasLiveInnings && (
              <button
                type="button"
                onClick={() => onNavigate('scoring')}
                className="text-left p-4 rounded-xl border border-amber-500/40 bg-amber-50/70 dark:bg-amber-500/10 hover:border-amber-500 transition-colors"
              >
                <div className="text-xs font-semibold text-amber-800 dark:text-amber-300">
                  In Progress · Resume Scoring
                </div>
                <div className="font-bold text-slate-900 dark:text-white mt-1">
                  {batTeam?.name ?? 'Batting'} vs {bowlTeam?.name ?? 'Bowling'}
                </div>
                <div className="font-mono text-sm font-bold text-amber-800 dark:text-amber-400 mt-1 tabular-nums">
                  {state.scoring.runs}/{state.scoring.wickets} ({formatOvers(state.scoring.balls)} /{' '}
                  {state.scoring.oversLimit} ov)
                </div>
              </button>
            )}

            {recentMatches.map((m) => (
              <div
                key={m.id}
                className="p-4 rounded-xl bg-slate-50 dark:bg-[#171c26] border border-slate-200/80 dark:border-slate-800"
              >
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Completed Match
                  {m.target ? ` · Target ${m.target}` : ''}
                </div>
                <div className="font-bold text-slate-900 dark:text-amber-300 mt-1">
                  {m.batTeam} vs {m.bowlTeam}
                </div>
                <div className="font-mono text-sm text-slate-700 dark:text-slate-200 mt-1 tabular-nums">
                  {m.runs}/{m.wickets} in {m.overs} ov
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
