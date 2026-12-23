import { ChangeEvent, FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import { Download, Trash2, Upload } from 'lucide-react';
import {
  BASE_SQUAD_MEMBERS,
  formatINR,
  teamAuctionCount,
  teamRemaining,
} from '../data/seed';
import { CricketState, Team } from '../types/cricket';

interface TeamsViewProps {
  state: CricketState;
  onAddTeam: (team: Omit<Team, 'id'>) => void;
  onDeleteTeam: (teamId: string) => void;
}

function fitCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  startSize: number,
  minSize: number,
  weight: string
) {
  let size = startSize;
  while (size > minSize) {
    ctx.font = `${weight} ${size}px "Barlow Condensed", system-ui, sans-serif`;
    if (ctx.measureText(text).width <= maxWidth) break;
    size -= 2;
  }
  ctx.font = `${weight} ${size}px "Barlow Condensed", system-ui, sans-serif`;
}

export function TeamsView({ state, onAddTeam, onDeleteTeam }: TeamsViewProps) {
  const [name, setName] = useState('');
  const [sponsor, setSponsor] = useState('');
  const [captain, setCaptain] = useState('');
  const [icon, setIcon] = useState('');
  const [purse, setPurse] = useState('100000');
  const [photo, setPhoto] = useState('');
  const [photoLabel, setPhotoLabel] = useState('');

  const [posterTeamId, setPosterTeamId] = useState<string>(state.teams[0]?.id ?? '');
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!state.teams.some((t) => t.id === posterTeamId)) {
      setPosterTeamId(state.teams[0]?.id ?? '');
    }
  }, [state.teams, posterTeamId]);

  const drawGenRef = useRef(0);

  const drawPoster = useCallback(() => {
    const canvas = canvasRef.current;
    const team = state.teams.find((t) => t.id === posterTeamId) || state.teams[0];
    if (!canvas || !team) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const gen = ++drawGenRef.current;
    const W = 600;
    const H = 750;

    // Reset transform/clip stack safely
    ctx.setTransform(1, 0, 0, 1, 0, 0);

    // Background obsidian + brushed gold radial sheen
    const bgGrad = ctx.createLinearGradient(0, 0, W, H);
    bgGrad.addColorStop(0, '#19140a');
    bgGrad.addColorStop(0.55, '#090b0f');
    bgGrad.addColorStop(1, '#040507');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    const glow = ctx.createRadialGradient(480, 90, 20, 480, 90, 380);
    glow.addColorStop(0, 'rgba(212, 175, 55, 0.24)');
    glow.addColorStop(1, 'rgba(212, 175, 55, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    // Outer & inner metallic gold frame
    const goldGrad = ctx.createLinearGradient(0, 0, W, H);
    goldGrad.addColorStop(0, '#f5e08e');
    goldGrad.addColorStop(0.45, '#d4af37');
    goldGrad.addColorStop(1, '#8a6614');

    ctx.strokeStyle = goldGrad;
    ctx.lineWidth = 6;
    ctx.strokeRect(22, 22, W - 44, H - 44);

    ctx.strokeStyle = 'rgba(212, 175, 55, 0.4)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(34, 34, W - 68, H - 68);

    // Strictly NO tournament name on poster
    ctx.fillStyle = '#d4af37';
    ctx.font = '700 18px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('OFFICIAL SQUAD POSTER', W / 2, 86);

    // Decorative hairline below kicker
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.45)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(190, 102);
    ctx.lineTo(410, 102);
    ctx.stroke();

    // Team name (auto-fit so long names stay inside frame)
    ctx.fillStyle = '#ffffff';
    fitCanvasText(ctx, team.name.toUpperCase(), 490, 56, 30, '800');
    ctx.fillText(team.name.toUpperCase(), W / 2, 162);

    // Sponsor line
    ctx.fillStyle = '#ebd077';
    ctx.font = '600 22px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(`Sponsor: ${team.sponsor}`, W / 2, 204);

    const drawFooterDetails = () => {
      // Gold ring around portrait
      ctx.strokeStyle = goldGrad;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(W / 2, 368, 118, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(245, 224, 142, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(W / 2, 368, 128, 0, Math.PI * 2);
      ctx.stroke();

      // Divider above captain/icon
      ctx.strokeStyle = 'rgba(212, 175, 55, 0.35)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(96, 532);
      ctx.lineTo(504, 532);
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '600 14px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText('CAPTAIN', W / 2, 566);

      ctx.fillStyle = '#ffffff';
      fitCanvasText(ctx, team.captain, 470, 34, 22, '700');
      ctx.fillText(team.captain, W / 2, 600);

      ctx.fillStyle = '#cbd5e1';
      ctx.font = '600 14px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText('ICON PLAYER', W / 2, 646);

      ctx.fillStyle = '#d4af37';
      fitCanvasText(ctx, team.icon, 470, 34, 22, '700');
      ctx.fillText(team.icon, W / 2, 680);
    };

    const drawFallbackCircle = () => {
      ctx.save();
      ctx.beginPath();
      ctx.arc(W / 2, 368, 116, 0, Math.PI * 2);
      ctx.clip();
      ctx.fillStyle = '#1b202b';
      ctx.fillRect(W / 2 - 116, 368 - 116, 232, 232);
      ctx.fillStyle = '#d4af37';
      ctx.font = '800 78px "Barlow Condensed", system-ui, sans-serif';
      ctx.fillText(team.name.slice(0, 2).toUpperCase(), W / 2, 394);
      ctx.restore();
      drawFooterDetails();
    };

    if (team.photo) {
      const img = new Image();
      img.onload = () => {
        if (gen !== drawGenRef.current) return;
        ctx.save();
        ctx.beginPath();
        ctx.arc(W / 2, 368, 116, 0, Math.PI * 2);
        ctx.clip();
        const scale = Math.max(232 / img.width, 232 / img.height);
        const dw = img.width * scale;
        const dh = img.height * scale;
        ctx.drawImage(img, W / 2 - dw / 2, 368 - dh / 2, dw, dh);
        ctx.restore();
        drawFooterDetails();
      };
      img.onerror = () => {
        if (gen !== drawGenRef.current) return;
        drawFallbackCircle();
      };
      img.src = team.photo;
      return;
    }

    drawFallbackCircle();
  }, [posterTeamId, state.teams]);

  useEffect(() => {
    drawPoster();
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(() => drawPoster());
    }
  }, [drawPoster]);

  const handlePhotoChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      setPhoto('');
      setPhotoLabel('');
      return;
    }
    setPhotoLabel(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhoto(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedSponsor = sponsor.trim();
    const trimmedCaptain = captain.trim();
    const trimmedIcon = icon.trim();
    if (!trimmedName || !trimmedSponsor || !trimmedCaptain || !trimmedIcon) return;

    onAddTeam({
      name: trimmedName,
      sponsor: trimmedSponsor,
      captain: trimmedCaptain,
      icon: trimmedIcon,
      purse: Math.max(10000, Number(purse) || 100000),
      photo,
    });

    setName('');
    setSponsor('');
    setCaptain('');
    setIcon('');
    setPurse('100000');
    setPhoto('');
    setPhotoLabel('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleDownloadPoster = () => {
    const canvas = canvasRef.current;
    const team = state.teams.find((t) => t.id === posterTeamId) || state.teams[0];
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `${(team?.name || 'team').toLowerCase().replace(/\s+/g, '-')}-poster.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <div className="space-y-6">
      <div className="grid lg:grid-cols-2 gap-6 items-start">
        {/* Add Team Form */}
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11151d] p-5 sm:p-6 space-y-4 text-sm"
        >
          <div>
            <h2 className="font-display text-3xl font-extrabold text-slate-900 dark:text-amber-400">
              Add Unlimited Team
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              New teams automatically sync with Auctions, Scoring, Fixtures, and Posters.
            </p>
          </div>

          <label className="block space-y-1">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
              Team Name
            </span>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Royal Challengers"
              className="w-full h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#171c26] px-3 text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
              Sponsor Name
            </span>
            <input
              type="text"
              required
              value={sponsor}
              onChange={(e) => setSponsor(e.target.value)}
              placeholder="e.g. Apex Motors"
              className="w-full h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#171c26] px-3 text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
            />
          </label>

          <div className="grid sm:grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                Captain
              </span>
              <input
                type="text"
                required
                value={captain}
                onChange={(e) => setCaptain(e.target.value)}
                placeholder="Captain Name"
                className="w-full h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#171c26] px-3 text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                Icon Player
              </span>
              <input
                type="text"
                required
                value={icon}
                onChange={(e) => setIcon(e.target.value)}
                placeholder="Icon Player Name"
                className="w-full h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#171c26] px-3 text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
              />
            </label>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                Auction Purse (₹)
              </span>
              <input
                type="number"
                min={10000}
                step={5000}
                value={purse}
                onChange={(e) => setPurse(e.target.value)}
                className="w-full h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#171c26] px-3 font-mono tabular-nums text-slate-900 dark:text-slate-100"
              />
            </label>

            <div className="space-y-1">
              <span className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                Team / Sponsor Photo
              </span>
              <label className="flex items-center justify-center gap-2 h-10 rounded-lg border border-dashed border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-[#171c26] px-3 text-xs text-slate-600 dark:text-slate-300 hover:border-amber-500/60 cursor-pointer transition-colors truncate">
                <Upload className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{photoLabel || 'Upload image'}</span>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <button
            type="submit"
            className="w-full gold-grad h-11 rounded-xl text-slate-950 font-bold text-sm transition-transform active:scale-[0.98]"
          >
            Add Team
          </button>
        </form>

        {/* Metallic Gold/Black Squad Poster Canvas (NO tournament name) */}
        <section className="rounded-2xl border border-slate-200 dark:border-amber-500/30 bg-white dark:bg-[#11151d] p-5 sm:p-6 flex flex-col items-center gap-4">
          <canvas
            ref={canvasRef}
            width={600}
            height={750}
            className="w-full max-w-[340px] rounded-xl border border-amber-500/40 poster-surface shadow-xl"
          />

          <div className="flex flex-wrap items-center justify-center gap-2 w-full">
            <select
              aria-label="Select team for poster"
              value={posterTeamId}
              onChange={(e) => setPosterTeamId(e.target.value)}
              className="h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#171c26] px-3 text-sm text-slate-900 dark:text-slate-100"
            >
              {state.teams.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleDownloadPoster}
              className="gold-grad inline-flex items-center gap-2 h-10 px-4 rounded-lg text-slate-950 font-bold text-sm whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              Download PNG
            </button>
          </div>
        </section>
      </div>

      {/* Teams Directory */}
      <section className="space-y-3">
        <h3 className="text-base font-bold text-slate-900 dark:text-amber-300">
          Registered Teams ({state.teams.length})
        </h3>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {state.teams.map((team) => {
            const rem = teamRemaining(state.players, team);
            const boughtCount = teamAuctionCount(state.players, team.id);
            const isConfirming = pendingDeleteId === team.id;

            return (
              <article
                key={team.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#11151d] p-4 flex items-start justify-between gap-3"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-full shrink-0 overflow-hidden bg-slate-900 border border-amber-500/40 flex items-center justify-center font-display font-bold text-amber-400 text-lg">
                    {team.photo ? (
                      <img
                        src={team.photo}
                        alt={team.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      team.name.slice(0, 2).toUpperCase()
                    )}
                  </div>
                  <div className="min-w-0 text-sm">
                    <h4 className="font-bold text-slate-900 dark:text-amber-300 truncate">
                      {team.name}
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-slate-300 truncate">
                      Sponsor: {team.sponsor}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                      C: {team.captain} · Icon: {team.icon}
                    </p>
                    <p className="text-xs font-mono text-emerald-700 dark:text-emerald-400 mt-1 tabular-nums">
                      Rem {formatINR(rem)} · Squad {BASE_SQUAD_MEMBERS + boughtCount}
                    </p>
                  </div>
                </div>

                {isConfirming ? (
                  <div className="flex flex-col gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteTeam(team.id);
                        setPendingDeleteId(null);
                      }}
                      className="px-2.5 py-1 rounded-md bg-rose-600 text-white text-xs font-semibold hover:bg-rose-500"
                    >
                      Confirm
                    </button>
                    <button
                      type="button"
                      onClick={() => setPendingDeleteId(null)}
                      className="px-2.5 py-1 rounded-md border border-slate-300 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setPendingDeleteId(team.id)}
                    aria-label={`Delete ${team.name}`}
                    className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-rose-200 dark:border-rose-500/30 text-rose-600 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-500/10 shrink-0 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
