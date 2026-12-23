import { FormEvent, useState } from 'react';
import { Undo2 } from 'lucide-react';
import {
  AUCTION_SLOTS_PER_TEAM,
  BASE_SQUAD_MEMBERS,
  ROLES,
  formatINR,
  maxBidForTeam,
  teamAuctionCount,
  teamRemaining,
} from '../data/seed';
import { CricketState, PlayerRole } from '../types/cricket';

interface AuctionViewProps {
  state: CricketState;
  onBumpBid: (increment: number, preferredTeamId?: string) => void;
  onMarkSold: () => void;
  onMarkUnsold: () => void;
  onNextPlayer: () => void;
  onPrevPlayer: () => void;
  onUndoAuction: () => void;
  onAddPlayer: (name: string, role: PlayerRole, basePrice: number) => void;
  onJumpToPlayer: (index: number) => void;
}

export function AuctionView({
  state,
  onBumpBid,
  onMarkSold,
  onMarkUnsold,
  onNextPlayer,
  onPrevPlayer,
  onUndoAuction,
  onAddPlayer,
  onJumpToPlayer,
}: AuctionViewProps) {
  const [name, setName] = useState('');
  const [role, setRole] = useState<PlayerRole>('Batsman');
  const [basePrice, setBasePrice] = useState('5000');

  const safeIndex = state.players.length
    ? ((state.auctionIndex % state.players.length) + state.players.length) %
      state.players.length
    : 0;
  const player = state.players[safeIndex];
  const currentBidder = state.currentBidderId
    ? state.teams.find((t) => t.id === state.currentBidderId)
    : undefined;

  const activeBidAmount = player ? Math.max(player.basePrice, state.currentBid) : 0;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    onAddPlayer(trimmed, role, Math.max(1000, Number(basePrice) || 5000));
    setName('');
    setBasePrice('5000');
  };

  const statusTextColor =
    player?.status === 'SOLD'
      ? 'text-emerald-700 dark:text-emerald-400'
      : player?.status === 'UNSOLD'
        ? 'text-amber-700 dark:text-amber-400'
        : 'text-slate-600 dark:text-slate-300';

  const soldOwner = player?.teamId
    ? state.teams.find((t) => t.id === player.teamId)?.name
    : null;

  return (
    <div className="grid lg:grid-cols-3 gap-6 items-start">
      {/* Main Bidding Stage */}
      <section className="lg:col-span-2 rounded-2xl border border-slate-200 dark:border-amber-500/30 bg-white dark:bg-[#11151d] p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-3xl font-extrabold text-slate-900 dark:text-amber-400">
              Live Auction Bidding
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
              Player {safeIndex + 1} / {state.players.length} ·{' '}
              <span className={`font-semibold ${statusTextColor}`}>
                {player?.status ?? 'PENDING'}
              </span>
              {soldOwner && ` · ${soldOwner} (${formatINR(player?.soldPrice ?? 0)})`}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onPrevPlayer}
              className="px-3 h-9 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-amber-500/50 transition-colors"
            >
              Prev
            </button>
            <button
              type="button"
              onClick={onNextPlayer}
              className="px-3 h-9 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-amber-500/50 transition-colors"
            >
              Next
            </button>
          </div>
        </div>

        {/* Active Player Readout */}
        {player && (
          <div className="rounded-xl bg-slate-50 dark:bg-[#0b0d12] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
            <div className="min-w-0">
              <div className="text-xs font-semibold text-amber-700 dark:text-amber-400">
                {player.role} · {player.id}
              </div>
              <div className="font-display text-4xl sm:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-1 break-words">
                {player.name}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-2 font-mono tabular-nums">
                Base Price: {formatINR(player.basePrice)} · {player.runs} runs · {player.wickets} wkts
              </div>
            </div>

            <div className="sm:text-right shrink-0">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Current Bid
              </div>
              <div className="font-display text-5xl font-extrabold text-emerald-700 dark:text-emerald-400 tabular-nums mt-0.5">
                {formatINR(activeBidAmount)}
              </div>
              <div className="text-xs font-semibold text-amber-700 dark:text-amber-300 mt-1">
                Highest Bidder: {currentBidder ? currentBidder.name : 'None'}
              </div>
            </div>
          </div>
        )}

        {/* Bid Controls */}
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onBumpBid(1000)}
              className="px-4 h-11 rounded-xl bg-slate-100 dark:bg-[#171c26] hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-bold font-mono text-slate-900 dark:text-slate-100 tabular-nums transition-colors"
            >
              +₹1,000
            </button>
            <button
              type="button"
              onClick={() => onBumpBid(2000)}
              className="px-4 h-11 rounded-xl bg-slate-100 dark:bg-[#171c26] hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-bold font-mono text-slate-900 dark:text-slate-100 tabular-nums transition-colors"
            >
              +₹2,000
            </button>
            <button
              type="button"
              onClick={() => onBumpBid(5000)}
              className="px-4 h-11 rounded-xl bg-slate-100 dark:bg-[#171c26] hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-bold font-mono text-slate-900 dark:text-slate-100 tabular-nums transition-colors"
            >
              +₹5,000
            </button>

            <div className="flex-1" />

            <button
              type="button"
              onClick={onMarkSold}
              className="px-5 h-11 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm transition-colors"
            >
              Sold
            </button>
            <button
              type="button"
              onClick={onMarkUnsold}
              className="px-4 h-11 rounded-xl border border-amber-500/50 bg-amber-50 dark:bg-amber-500/15 text-amber-900 dark:text-amber-300 font-bold text-sm hover:bg-amber-100 dark:hover:bg-amber-500/25 transition-colors"
            >
              Unsold
            </button>
            <button
              type="button"
              onClick={onUndoAuction}
              disabled={state.auctionHistory.length === 0}
              className="inline-flex items-center gap-1.5 px-3.5 h-11 rounded-xl border border-rose-300 dark:border-rose-500/40 text-rose-700 dark:text-rose-300 font-semibold text-sm hover:bg-rose-50 dark:hover:bg-rose-500/10 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <Undo2 className="w-4 h-4" />
              Undo
            </button>
          </div>

          {/* Direct Team Bid Buttons */}
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80">
            <div className="text-xs text-slate-500 dark:text-slate-400 mb-2">
              Tap a team to place the next bid (+₹1,000 after opening)
            </div>
            <div className="flex flex-wrap gap-2">
              {state.teams.map((team) => {
                const maxB = maxBidForTeam(state.players, team);
                const nextBid = state.currentBidderId
                  ? activeBidAmount + 1000
                  : player?.basePrice ?? 5000;
                const canAfford = maxB >= nextBid;
                const isHighest = team.id === state.currentBidderId;

                return (
                  <button
                    key={team.id}
                    type="button"
                    disabled={!canAfford}
                    onClick={() => onBumpBid(1000, team.id)}
                    className={`px-3 py-2 rounded-lg text-xs font-semibold border transition-colors whitespace-nowrap ${
                      isHighest
                        ? 'gold-grad border-transparent text-slate-950 font-bold'
                        : canAfford
                          ? 'bg-slate-50 dark:bg-[#171c26] border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:border-amber-500/60'
                          : 'bg-slate-100 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-600 cursor-not-allowed'
                    }`}
                  >
                    {team.name}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Quick Jump Queue */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="text-slate-500 dark:text-slate-400">
            Jump to player:
          </span>
          <select
            aria-label="Jump to player in auction pool"
            value={safeIndex}
            onChange={(e) => onJumpToPlayer(Number(e.target.value))}
            className="h-9 max-w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#171c26] px-3 text-xs text-slate-900 dark:text-slate-100"
          >
            {state.players.map((p, idx) => (
              <option key={p.id} value={idx}>
                #{idx + 1} · {p.name} ({p.role}) — {p.status}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Right Rail: Add Player & Purses */}
      <aside className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11151d] p-5 sm:p-6 space-y-6">
        <div>
          <h3 className="text-base font-bold text-slate-900 dark:text-amber-300 mb-3">
            Add Custom Player
          </h3>
          <form onSubmit={handleSubmit} className="space-y-3 text-sm">
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Player Name"
              className="w-full h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#171c26] px-3 text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                aria-label="Player role"
                value={role}
                onChange={(e) => setRole(e.target.value as PlayerRole)}
                className="w-full h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#171c26] px-2.5 text-slate-900 dark:text-slate-100"
              >
                {ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
              <input
                type="number"
                min={1000}
                step={500}
                aria-label="Base price"
                value={basePrice}
                onChange={(e) => setBasePrice(e.target.value)}
                placeholder="Base ₹"
                className="w-full h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#171c26] px-3 font-mono tabular-nums text-slate-900 dark:text-slate-100"
              />
            </div>
            <button
              type="submit"
              className="w-full gold-grad h-10 rounded-lg text-slate-950 font-bold text-sm"
            >
              Add to Auction Pool
            </button>
          </form>
        </div>

        <div className="border-t border-slate-100 dark:border-slate-800/80 pt-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-amber-300">
              Team Purses & Max Bid Guard
            </h3>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800/80 max-h-80 overflow-y-auto pr-1">
            {state.teams.map((team) => {
              const rem = teamRemaining(state.players, team);
              const maxB = maxBidForTeam(state.players, team);
              const count = teamAuctionCount(state.players, team.id);
              const totalSquad = BASE_SQUAD_MEMBERS + count;

              return (
                <div
                  key={team.id}
                  className="py-2.5 flex items-center justify-between gap-2 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-bold text-slate-900 dark:text-white truncate">
                      {team.name}
                    </div>
                    <div className="text-slate-500 dark:text-slate-400 tabular-nums">
                      Squad {totalSquad}/{BASE_SQUAD_MEMBERS + AUCTION_SLOTS_PER_TEAM} · Auction{' '}
                      {count}/{AUCTION_SLOTS_PER_TEAM}
                    </div>
                  </div>
                  <div className="text-right shrink-0 font-mono tabular-nums">
                    <div className="font-bold text-amber-700 dark:text-amber-300">
                      Rem {formatINR(rem)}
                    </div>
                    <div className="text-emerald-700 dark:text-emerald-400">
                      Max {formatINR(maxB)}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </aside>
    </div>
  );
}
