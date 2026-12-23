import { useCallback, useEffect, useRef, useState } from 'react';
import { AuctionView } from './components/AuctionView';
import { Header } from './components/Header';
import { HomeView } from './components/HomeView';
import { PlayersView } from './components/PlayersView';
import { ScorecardView } from './components/ScorecardView';
import { ScoringView } from './components/ScoringView';
import { TeamsView } from './components/TeamsView';
import { ToastContainer } from './components/Toast';
import { TournamentsView } from './components/TournamentsView';
import {
  THEME_KEY,
  defaultState,
  formatINR,
  formatOvers,
  loadState,
  maxBidForTeam,
  saveState,
} from './data/seed';
import {
  CricketState,
  Fixture,
  PlayerRole,
  ScoringSnapshot,
  TabId,
  Team,
  ToastMessage,
} from './types/cricket';

function snapshotFromScoring(scoring: CricketState['scoring']): ScoringSnapshot {
  return {
    batTeamId: scoring.batTeamId,
    bowlTeamId: scoring.bowlTeamId,
    oversLimit: scoring.oversLimit,
    target: scoring.target,
    runs: scoring.runs,
    wickets: scoring.wickets,
    balls: scoring.balls,
    timeline: [...scoring.timeline],
    commentary: [...scoring.commentary],
  };
}

export default function App() {
  const [state, setState] = useState<CricketState>(() => loadState());
  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const saved = window.localStorage.getItem(THEME_KEY);
      if (saved === 'light') return false;
      if (saved === 'dark') return true;
      return true;
    } catch {
      return true;
    }
  });
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const toastIdRef = useRef(1);

  const pushToast = useCallback(
    (text: string, tone: ToastMessage['tone'] = 'info') => {
      const id = toastIdRef.current++;
      setToasts((prev) => [...prev.slice(-3), { id, text, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3200);
    },
    []
  );

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      window.localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage error
    }
  }, [isDark]);

  const handleResetData = () => {
    const fresh = defaultState();
    setState(fresh);
    pushToast('All MYcricket data has been reset to defaults.', 'info');
  };

  // Tournaments handlers
  const handleGenerateFixtures = (format: 'league' | 'knockout') => {
    const names = state.teams.map((t) => t.name);
    const fixtures: Fixture[] = [];
    if (format === 'league') {
      for (let i = 0; i < names.length; i += 1) {
        for (let j = i + 1; j < names.length; j += 1) {
          fixtures.push({
            id: `FX-${Date.now()}-${fixtures.length + 1}`,
            a: names[i],
            b: names[j],
            stage: 'League',
          });
        }
      }
    } else {
      for (let i = 0; i < names.length; i += 2) {
        fixtures.push({
          id: `FX-${Date.now()}-${fixtures.length + 1}`,
          a: names[i],
          b: names[i + 1] || 'BYE',
          stage: 'Knockout R1',
        });
      }
    }
    setState((prev) => ({ ...prev, fixtures }));
    pushToast(
      `Generated ${fixtures.length} ${format === 'league' ? 'round-robin' : 'knockout'} fixtures.`,
      'success'
    );
  };

  const handleClearFixtures = () => {
    setState((prev) => ({ ...prev, fixtures: [] }));
    pushToast('Fixtures cleared.', 'info');
  };

  const handleStartFixture = (fixture: Fixture) => {
    const teamA = state.teams.find((t) => t.name === fixture.a);
    const teamB = state.teams.find((t) => t.name === fixture.b);
    if (!teamA || !teamB) return;

    setState((prev) => ({
      ...prev,
      scoring: {
        ...prev.scoring,
        batTeamId: teamA.id,
        bowlTeamId: teamB.id,
        target: null,
        runs: 0,
        wickets: 0,
        balls: 0,
        timeline: [],
        history: [],
      },
    }));
    setActiveTab('scoring');
    pushToast(`Loaded ${teamA.name} vs ${teamB.name} in Live Scoring.`, 'success');
  };

  // Auction handlers
  const handleBumpBid = (increment: number, preferredTeamId?: string) => {
    const safeIdx =
      ((state.auctionIndex % state.players.length) + state.players.length) %
      state.players.length;
    const player = state.players[safeIdx];
    if (!player) return;

    const nextBid = state.currentBidderId
      ? Math.max(player.basePrice, state.currentBid) + increment
      : player.basePrice;

    let bidder = preferredTeamId
      ? state.teams.find((t) => t.id === preferredTeamId)
      : undefined;

    if (bidder && maxBidForTeam(state.players, bidder) < nextBid) {
      pushToast(
        `${bidder.name} cannot bid ${formatINR(nextBid)} (max bid guard active).`,
        'warning'
      );
      return;
    }

    if (!bidder) {
      bidder =
        state.teams.find(
          (t) =>
            maxBidForTeam(state.players, t) >= nextBid && t.id !== state.currentBidderId
        ) || state.teams.find((t) => maxBidForTeam(state.players, t) >= nextBid);
    }

    if (!bidder) {
      pushToast(
        `No team has enough max bid purse remaining for ${formatINR(nextBid)}.`,
        'warning'
      );
      return;
    }

    setState((prev) => ({
      ...prev,
      currentBid: nextBid,
      currentBidderId: bidder!.id,
    }));
  };

  const handleMarkSold = () => {
    const safeIdx =
      ((state.auctionIndex % state.players.length) + state.players.length) %
      state.players.length;
    const player = state.players[safeIdx];
    if (!player) return;
    if (!state.currentBidderId) {
      pushToast('Place a bid first before marking SOLD.', 'warning');
      return;
    }
    const price = Math.max(player.basePrice, state.currentBid);
    const team = state.teams.find((t) => t.id === state.currentBidderId);

    setState((prev) => {
      const updatedPlayers = prev.players.map((p, idx) =>
        idx === safeIdx
          ? { ...p, status: 'SOLD' as const, teamId: prev.currentBidderId, soldPrice: price }
          : p
      );
      const nextIndex = (safeIdx + 1) % updatedPlayers.length;
      const nextPlayer = updatedPlayers[nextIndex];
      return {
        ...prev,
        players: updatedPlayers,
        auctionHistory: [
          ...prev.auctionHistory,
          {
            playerId: player.id,
            prevStatus: player.status,
            prevTeamId: player.teamId,
            prevPrice: player.soldPrice,
            index: safeIdx,
          },
        ],
        auctionIndex: nextIndex,
        currentBid: nextPlayer?.basePrice ?? 5000,
        currentBidderId: null,
      };
    });

    pushToast(`${player.name} sold to ${team?.name ?? 'Team'} for ${formatINR(price)}.`, 'success');
  };

  const handleMarkUnsold = () => {
    const safeIdx =
      ((state.auctionIndex % state.players.length) + state.players.length) %
      state.players.length;
    const player = state.players[safeIdx];
    if (!player) return;

    setState((prev) => {
      const updatedPlayers = prev.players.map((p, idx) =>
        idx === safeIdx ? { ...p, status: 'UNSOLD' as const, teamId: null, soldPrice: 0 } : p
      );
      const nextIndex = (safeIdx + 1) % updatedPlayers.length;
      const nextPlayer = updatedPlayers[nextIndex];
      return {
        ...prev,
        players: updatedPlayers,
        auctionHistory: [
          ...prev.auctionHistory,
          {
            playerId: player.id,
            prevStatus: player.status,
            prevTeamId: player.teamId,
            prevPrice: player.soldPrice,
            index: safeIdx,
          },
        ],
        auctionIndex: nextIndex,
        currentBid: nextPlayer?.basePrice ?? 5000,
        currentBidderId: null,
      };
    });

    pushToast(`${player.name} marked unsold.`, 'info');
  };

  const handleStepPlayer = (delta: number) => {
    setState((prev) => {
      if (prev.players.length === 0) return prev;
      const nextIndex =
        (((prev.auctionIndex + delta) % prev.players.length) + prev.players.length) %
        prev.players.length;
      return {
        ...prev,
        auctionIndex: nextIndex,
        currentBid: prev.players[nextIndex]?.basePrice ?? 5000,
        currentBidderId: null,
      };
    });
  };

  const handleJumpToPlayer = (index: number) => {
    setState((prev) => {
      if (index < 0 || index >= prev.players.length) return prev;
      return {
        ...prev,
        auctionIndex: index,
        currentBid: prev.players[index]?.basePrice ?? 5000,
        currentBidderId: null,
      };
    });
  };

  const handleUndoAuction = () => {
    if (state.auctionHistory.length === 0) return;
    setState((prev) => {
      const last = prev.auctionHistory[prev.auctionHistory.length - 1];
      if (!last) return prev;
      const updatedPlayers = prev.players.map((p) =>
        p.id === last.playerId
          ? {
              ...p,
              status: last.prevStatus,
              teamId: last.prevTeamId,
              soldPrice: last.prevPrice,
            }
          : p
      );
      const restoredPlayer = updatedPlayers.find((p) => p.id === last.playerId);
      return {
        ...prev,
        players: updatedPlayers,
        auctionHistory: prev.auctionHistory.slice(0, -1),
        auctionIndex: last.index,
        currentBid: restoredPlayer?.basePrice ?? 5000,
        currentBidderId: null,
      };
    });
    pushToast('Last auction decision undone.', 'info');
  };

  const handleAddPlayer = (name: string, role: PlayerRole, basePrice: number) => {
    setState((prev) => ({
      ...prev,
      players: [
        ...prev.players,
        {
          id: `P${prev.players.length + 1}`,
          name,
          role,
          basePrice,
          soldPrice: 0,
          teamId: null,
          status: 'PENDING',
          runs: 0,
          wickets: 0,
        },
      ],
    }));
    pushToast(`${name} added to the auction pool.`, 'success');
  };

  // Scoring handlers
  const handleUpdateScoringMeta = (patch: {
    batTeamId?: string;
    bowlTeamId?: string;
    oversLimit?: number;
    target?: number | null;
  }) => {
    setState((prev) => ({
      ...prev,
      scoring: {
        ...prev.scoring,
        ...patch,
      },
    }));
  };

  const handleAddBall = (runs: number) => {
    setState((prev) => {
      const snap = snapshotFromScoring(prev.scoring);
      const ballLabel = `${Math.floor(prev.scoring.balls / 6)}.${(prev.scoring.balls % 6) + 1}`;
      const newLine =
        runs === 4
          ? `Ball ${ballLabel}: FOUR! (+4 runs)`
          : runs === 6
            ? `Ball ${ballLabel}: SIX! (+6 runs)`
            : `Ball ${ballLabel}: ${runs} run${runs === 1 ? '' : 's'}`;

      return {
        ...prev,
        scoring: {
          ...prev.scoring,
          runs: prev.scoring.runs + runs,
          balls: prev.scoring.balls + 1,
          timeline: [...prev.scoring.timeline, String(runs)],
          commentary: [newLine, ...prev.scoring.commentary],
          history: [...prev.scoring.history, snap],
        },
      };
    });
  };

  const handleAddExtra = (type: 'WD' | 'NB') => {
    setState((prev) => {
      const snap = snapshotFromScoring(prev.scoring);
      const newLine = `Extra (${type === 'WD' ? 'Wide' : 'No-Ball'}): +1 run`;
      return {
        ...prev,
        scoring: {
          ...prev.scoring,
          runs: prev.scoring.runs + 1,
          timeline: [...prev.scoring.timeline, type],
          commentary: [newLine, ...prev.scoring.commentary],
          history: [...prev.scoring.history, snap],
        },
      };
    });
  };

  const handleAddWicket = () => {
    setState((prev) => {
      const snap = snapshotFromScoring(prev.scoring);
      const ballLabel = `${Math.floor(prev.scoring.balls / 6)}.${(prev.scoring.balls % 6) + 1}`;
      const nextWkts = prev.scoring.wickets + 1;
      const newLine = `Ball ${ballLabel}: WICKET! Score ${prev.scoring.runs}/${nextWkts}`;
      return {
        ...prev,
        scoring: {
          ...prev.scoring,
          wickets: nextWkts,
          balls: prev.scoring.balls + 1,
          timeline: [...prev.scoring.timeline, 'W'],
          commentary: [newLine, ...prev.scoring.commentary],
          history: [...prev.scoring.history, snap],
        },
      };
    });
  };

  const handleUndoBall = () => {
    setState((prev) => {
      if (prev.scoring.history.length === 0) return prev;
      const last = prev.scoring.history[prev.scoring.history.length - 1];
      return {
        ...prev,
        scoring: {
          ...last,
          history: prev.scoring.history.slice(0, -1),
        },
      };
    });
  };

  const handleResetInnings = () => {
    setState((prev) => ({
      ...prev,
      scoring: {
        ...prev.scoring,
        runs: 0,
        wickets: 0,
        balls: 0,
        timeline: [],
        history: [],
      },
    }));
    pushToast('Current innings score cleared.', 'info');
  };

  const handleSaveMatch = () => {
    const s = state.scoring;
    const batTeamName = state.teams.find((t) => t.id === s.batTeamId)?.name ?? 'Team A';
    const bowlTeamName = state.teams.find((t) => t.id === s.bowlTeamId)?.name ?? 'Team B';

    setState((prev) => ({
      ...prev,
      completedMatches: [
        ...prev.completedMatches,
        {
          id: `M-${Date.now()}`,
          batTeam: batTeamName,
          bowlTeam: bowlTeamName,
          runs: s.runs,
          wickets: s.wickets,
          overs: formatOvers(s.balls),
          balls: s.balls,
          target: s.target,
          timestamp: Date.now(),
        },
      ],
      scoring: {
        batTeamId: s.bowlTeamId,
        bowlTeamId: s.batTeamId,
        oversLimit: s.oversLimit,
        target: s.target === null ? s.runs + 1 : null,
        runs: 0,
        wickets: 0,
        balls: 0,
        timeline: [],
        commentary: s.commentary,
        history: [],
      },
    }));

    pushToast(
      `Saved ${batTeamName} ${s.runs}/${s.wickets} (${formatOvers(s.balls)} ov) to Scorecard & Points Table.`,
      'success'
    );
  };

  const handleClearCommentary = () => {
    setState((prev) => ({
      ...prev,
      scoring: {
        ...prev.scoring,
        commentary: [],
      },
    }));
    pushToast('Commentary feed cleared.', 'info');
  };

  // Teams handlers
  const handleAddTeam = (teamData: Omit<Team, 'id'>) => {
    setState((prev) => ({
      ...prev,
      teams: [
        ...prev.teams,
        {
          ...teamData,
          id: `T${Date.now()}`,
        },
      ],
    }));
    pushToast(`${teamData.name} added to the tournament.`, 'success');
  };

  const handleDeleteTeam = (teamId: string) => {
    if (state.teams.length <= 2) {
      pushToast('Keep at least 2 teams in the tournament.', 'warning');
      return;
    }
    const target = state.teams.find((t) => t.id === teamId);
    setState((prev) => {
      const remainingTeams = prev.teams.filter((t) => t.id !== teamId);
      const updatedPlayers = prev.players.map((p) =>
        p.teamId === teamId ? { ...p, teamId: null, status: 'PENDING' as const, soldPrice: 0 } : p
      );
      const nextBat = remainingTeams.some((t) => t.id === prev.scoring.batTeamId)
        ? prev.scoring.batTeamId
        : remainingTeams[0]?.id ?? '';
      const nextBowl = remainingTeams.some((t) => t.id === prev.scoring.bowlTeamId)
        ? prev.scoring.bowlTeamId
        : remainingTeams[1]?.id ?? remainingTeams[0]?.id ?? '';

      return {
        ...prev,
        teams: remainingTeams,
        players: updatedPlayers,
        scoring: {
          ...prev.scoring,
          batTeamId: nextBat,
          bowlTeamId: nextBowl,
        },
      };
    });
    pushToast(`${target?.name ?? 'Team'} removed and its auction players returned to pool.`, 'info');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#0b0d12] text-slate-900 dark:text-slate-100 transition-colors">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
        onResetData={handleResetData}
      />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {activeTab === 'home' && <HomeView state={state} onNavigate={setActiveTab} />}
        {activeTab === 'tournaments' && (
          <TournamentsView
            state={state}
            onGenerateFixtures={handleGenerateFixtures}
            onClearFixtures={handleClearFixtures}
            onStartFixture={handleStartFixture}
          />
        )}
        {activeTab === 'auction' && (
          <AuctionView
            state={state}
            onBumpBid={handleBumpBid}
            onMarkSold={handleMarkSold}
            onMarkUnsold={handleMarkUnsold}
            onNextPlayer={() => handleStepPlayer(1)}
            onPrevPlayer={() => handleStepPlayer(-1)}
            onUndoAuction={handleUndoAuction}
            onAddPlayer={handleAddPlayer}
            onJumpToPlayer={handleJumpToPlayer}
          />
        )}
        {activeTab === 'scoring' && (
          <ScoringView
            state={state}
            onUpdateScoringMeta={handleUpdateScoringMeta}
            onAddBall={handleAddBall}
            onAddExtra={handleAddExtra}
            onAddWicket={handleAddWicket}
            onUndoBall={handleUndoBall}
            onResetInnings={handleResetInnings}
            onSaveMatch={handleSaveMatch}
          />
        )}
        {activeTab === 'scorecard' && (
          <ScorecardView
            state={state}
            onClearCommentary={handleClearCommentary}
            onNavigate={setActiveTab}
          />
        )}
        {activeTab === 'players' && <PlayersView state={state} />}
        {activeTab === 'teams' && (
          <TeamsView
            state={state}
            onAddTeam={handleAddTeam}
            onDeleteTeam={handleDeleteTeam}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 dark:border-slate-800/80 py-5 px-4 text-center text-xs text-slate-500 dark:text-slate-400">
        MYcricket · LocalStorage Offline Ready · WhatsApp: +91 8758790964 · pratiktirgar123@gmail.com
      </footer>

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
