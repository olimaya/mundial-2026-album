'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Search,
  Trophy,
  Star,
  Copy,
  XCircle,
  ChevronDown,
  ChevronUp,
  Shield,
  Users,
  User,
  Sparkles,
  RotateCcw,
  Grid3X3,
  List,
  BarChart3,
  Filter,
  Check,
  Minus,
  Plus,
  Loader2,
  LogOut,
  KeyRound,
} from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { AuthScreen } from '@/components/auth-screen';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { cn } from '@/lib/utils';

// ─── Types ───────────────────────────────────────────────────────
interface Sticker {
  id: number;
  number: number;
  team: string;
  teamCode: string;
  type: string;
  player: string | null;
  section: string;
  sectionOrder: number;
  teamOrder: number;
  stickerOrder: number;
  userSticker?: { id: number; stickerId: number; owned: boolean; quantity: number } | null;
}

interface Stats {
  total: number;
  uniqueOwned: number;
  totalCollected: number;
  totalMissing: number;
  totalDuplicates: number;
  progress: number;
  teamsCompleted: number;
  teamStats: { code: string; name: string; total: number; owned: number; missing: number; percentage: string }[];
  confStats: { confederation: string; total: number; owned: number; missing: number; percentage: string }[];
  missingStickers: { number: number; team: string; teamCode: string; player: string | null; type: string }[];
  duplicateStickers: { stickerId: number; number: number; team: string; teamCode: string; player: string | null; type: string; quantity: number; extras: number }[];
}

// ─── Constants ───────────────────────────────────────────────────
const TOTAL_STICKERS = 980;

const CONFEDERATION_CONFIG: Record<string, { label: string; color: string; bg: string; border: string; teams: string[] }> = {
  CONCACAF: { label: 'CONCACAF', color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-300', teams: ['CAN', 'MEX', 'USA', 'CRC', 'PAN', 'JAM'] },
  AFC: { label: 'AFC', color: 'text-red-600', bg: 'bg-red-50', border: 'border-red-300', teams: ['AUS', 'JPN', 'KOR', 'IRN', 'KSA', 'IRQ', 'QAT', 'JOR', 'UZB'] },
  CAF: { label: 'CAF', color: 'text-green-600', bg: 'bg-green-50', border: 'border-green-300', teams: ['MAR', 'EGY', 'NGA', 'SEN', 'CMR', 'ALG', 'TUN', 'GHA', 'CIV'] },
  CONMEBOL: { label: 'CONMEBOL', color: 'text-yellow-600', bg: 'bg-yellow-50', border: 'border-yellow-300', teams: ['ARG', 'BRA', 'URU', 'COL', 'ECU', 'PAR'] },
  OFC: { label: 'OFC', color: 'text-cyan-600', bg: 'bg-cyan-50', border: 'border-cyan-300', teams: ['NZL'] },
  UEFA: { label: 'UEFA', color: 'text-purple-600', bg: 'bg-purple-50', border: 'border-purple-300', teams: ['FRA', 'ENG', 'ESP', 'GER', 'POR', 'NED', 'BEL', 'ITA', 'CRO', 'DEN', 'POL', 'SUI', 'AUT', 'SRB', 'ROU', 'SVN', 'TUR'] },
};

const TEAM_FLAGS: Record<string, string> = {
  CAN: '🇨🇦', MEX: '🇲🇽', USA: '🇺🇸', CRC: '🇨🇷', PAN: '🇵🇦', JAM: '🇯🇲',
  AUS: '🇦🇺', JPN: '🇯🇵', KOR: '🇰🇷', IRN: '🇮🇷', KSA: '🇸🇦', IRQ: '🇮🇶', QAT: '🇶🇦', JOR: '🇯🇴', UZB: '🇺🇿',
  MAR: '🇲🇦', EGY: '🇪🇬', NGA: '🇳🇬', SEN: '🇸🇳', CMR: '🇨🇲', ALG: '🇩🇿', TUN: '🇹🇳', GHA: '🇬🇭', CIV: '🇨🇮',
  ARG: '🇦🇷', BRA: '🇧🇷', URU: '🇺🇾', COL: '🇨🇴', ECU: '🇪🇨', PAR: '🇵🇾',
  NZL: '🇳🇿',
  FRA: '🇫🇷', ENG: '🏴󠁧󠁢󠁥󠁮󠁧󠁿', ESP: '🇪🇸', GER: '🇩🇪', POR: '🇵🇹', NED: '🇳🇱', BEL: '🇧🇪', ITA: '🇮🇹', CRO: '🇭🇷', DEN: '🇩🇰', POL: '🇵🇱', SUI: '🇨🇭', AUT: '🇦🇹', SRB: '🇷🇸', ROU: '🇷🇴', SVN: '🇸🇮', TUR: '🇹🇷',
  SPE: '⭐',
};

const CONFEDERATION_FOR_TEAM: Record<string, string> = {};
Object.entries(CONFEDERATION_CONFIG).forEach(([conf, config]) => {
  config.teams.forEach(code => { CONFEDERATION_FOR_TEAM[code] = conf; });
});

function getConfederation(teamCode: string): string {
  return CONFEDERATION_FOR_TEAM[teamCode] || 'SPECIAL';
}

function getConfColor(conf: string) {
  const colors: Record<string, string> = {
    CONCACAF: 'border-l-blue-500',
    AFC: 'border-l-red-500',
    CAF: 'border-l-green-500',
    CONMEBOL: 'border-l-yellow-500',
    OFC: 'border-l-cyan-500',
    UEFA: 'border-l-purple-500',
    SPECIAL: 'border-l-amber-500',
  };
  return colors[conf] || 'border-l-gray-400';
}

function getConfBg(conf: string) {
  const bgs: Record<string, string> = {
    CONCACAF: 'bg-blue-500/10',
    AFC: 'bg-red-500/10',
    CAF: 'bg-green-500/10',
    CONMEBOL: 'bg-yellow-500/10',
    OFC: 'bg-cyan-500/10',
    UEFA: 'bg-purple-500/10',
    SPECIAL: 'bg-amber-500/10',
  };
  return bgs[conf] || 'bg-gray-500/10';
}

function getConfBarColor(conf: string) {
  const bgs: Record<string, string> = {
    CONCACAF: 'bg-blue-400',
    AFC: 'bg-red-400',
    CAF: 'bg-green-400',
    CONMEBOL: 'bg-yellow-400',
    OFC: 'bg-cyan-400',
    UEFA: 'bg-purple-400',
    SPECIAL: 'bg-amber-400',
  };
  return bgs[conf] || 'bg-gray-400';
}

function getTypeIcon(type: string) {
  switch (type) {
    case 'badge': return <Shield className="w-3.5 h-3.5" />;
    case 'team_photo': return <Users className="w-3.5 h-3.5" />;
    case 'special': return <Sparkles className="w-3.5 h-3.5" />;
    default: return <User className="w-3.5 h-3.5" />;
  }
}

function getTypeColor(type: string) {
  switch (type) {
    case 'badge': return 'text-amber-500';
    case 'team_photo': return 'text-blue-500';
    case 'special': return 'text-purple-500';
    default: return 'text-gray-500';
  }
}

// ─── Main Component ──────────────────────────────────────────────
export default function AlbumPage() {
  const { user, loading: authLoading, logout, changePassword, authHeaders } = useAuth();
  const { toast } = useToast();
  const [stickers, setStickers] = useState<Sticker[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState('teams');
  const [search, setSearch] = useState('');
  const [confederation, setConfederation] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [expandedTeam, setExpandedTeam] = useState<string | null>(null);
  const [showPasswordDialog, setShowPasswordDialog] = useState(false);
  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [pwdMsg, setPwdMsg] = useState('');
  const [pwdLoading, setPwdLoading] = useState(false);

  const fetchStickers = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      params.set('limit', '1000');
      if (confederation !== 'all') params.set('confederation', confederation);
      if (search) params.set('search', search);

      const res = await fetch(`/api/stickers?${params}`, {
        headers: { ...authHeaders() },
      });
      const data = await res.json();

      if (!res.ok || data.error) {
        setStickers([]);
        return;
      }

      let filtered = Array.isArray(data.stickers) ? data.stickers : [];
      if (statusFilter === 'collected') {
        filtered = filtered.filter((s: Sticker) => s.userSticker?.owned && s.userSticker.quantity > 0);
      } else if (statusFilter === 'missing') {
        filtered = filtered.filter((s: Sticker) => !s.userSticker?.owned || s.userSticker.quantity === 0);
      } else if (statusFilter === 'duplicates') {
        filtered = filtered.filter((s: Sticker) => s.userSticker && s.userSticker.quantity > 1);
      }

      setStickers(filtered);
    } catch (err) {
      console.error('Failed to fetch stickers', err);
      setStickers([]);
    }
  }, [confederation, search, statusFilter, authHeaders]);

  const fetchStats = useCallback(async () => {
    try {
      const res = await fetch('/api/stats', {
        headers: { ...authHeaders() },
      });
      const data = await res.json();

      if (!res.ok || data.error) {
        setStats(null);
        return;
      }

      setStats(data);
    } catch (err) {
      console.error('Failed to fetch stats', err);
      setStats(null);
    }
  }, [authHeaders]);

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      setLoading(true);
      await Promise.all([fetchStickers(), fetchStats()]);
      setLoading(false);
    };
    load();
  }, [fetchStickers, fetchStats, user]);

  const handleStickerAction = async (stickerId: number, action: 'toggle' | 'add_duplicate') => {
    setUpdating(stickerId);
    try {
      const res = await fetch('/api/stickers/bulk-update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify({ updates: [{ stickerId, action }] }),
      });
      const data = await res.json();
      if (data.success) {
        await Promise.all([fetchStickers(), fetchStats()]);
        if (action === 'toggle') {
          toast({ title: '✅ Figurita actualizada', description: 'Estado cambiado correctamente', duration: 1500 });
        } else {
          toast({ title: '🔁 Repetida agregada', description: 'Se añadió una copia extra', duration: 1500 });
        }
      }
    } catch {
      toast({ title: 'Error', description: 'No se pudo actualizar la figurita', variant: 'destructive' });
    } finally {
      setUpdating(null);
    }
  };

  const handleResetCollection = async () => {
    try {
      const res = await fetch('/api/stickers/reset', { method: 'POST', headers: { ...authHeaders() } });
      const data = await res.json();
      if (data.success) {
        await Promise.all([fetchStickers(), fetchStats()]);
        toast({ title: 'Álbum reiniciado', description: 'Collection has been reset', duration: 2000 });
      }
    } catch {
      toast({ title: 'Error', description: 'Failed to reset collection', variant: 'destructive' });
    }
  };

  // Group stickers by team
  const teamGroups = useMemo(() => {
    const groups = new Map<string, Sticker[]>();
    for (const s of stickers) {
      const key = s.teamCode;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key)!.push(s);
    }
    return Array.from(groups.entries()).sort(([a], [b]) => {
      const confA = getConfederation(a);
      const confB = getConfederation(b);
      const orderA = Object.keys(CONFEDERATION_CONFIG).indexOf(confA);
      const orderB = Object.keys(CONFEDERATION_CONFIG).indexOf(confB);
      if (orderA !== orderB) return orderA - orderB;
      const teamA = CONFEDERATION_CONFIG[confA]?.teams.indexOf(a) ?? 999;
      const teamB = CONFEDERATION_CONFIG[confB]?.teams.indexOf(b) ?? 999;
      return teamA - teamB;
    });
  }, [stickers]);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-blue-50 to-white">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
          <p className="text-blue-700 font-medium">Cargando...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthScreen />;
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-blue-50 to-white">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
          <p className="text-blue-700 font-medium">Cargando álbum...</p>
        </div>
      </div>
    );
  }

  const progressPercent = stats ? (stats.uniqueOwned / TOTAL_STICKERS) * 100 : 0;

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 via-white to-blue-50/30">
      {/* ─── Header / Hero ─── */}
      <header className="sticky top-0 z-50 bg-gradient-to-r from-blue-800 to-blue-900 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Trophy className="w-8 h-8 text-amber-400" />
              <div>
                <h1 className="text-xl md:text-2xl font-bold tracking-tight">
                  Mundial 2026
                </h1>
                <p className="text-blue-200 text-xs md:text-sm">
                  Álbum de {user.displayName || user.username}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="ghost" size="sm" className="text-blue-200 hover:text-white hover:bg-blue-700">
                  <RotateCcw className="w-4 h-4 mr-1" />
                  <span className="hidden sm:inline">Reiniciar</span>
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>¿Reiniciar colección?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Esto eliminará todo el progreso de tu álbum. Esta acción no se puede deshacer.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                  <AlertDialogAction onClick={handleResetCollection} className="bg-red-600 hover:bg-red-700">
                    Reiniciar
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => { setShowPasswordDialog(true); setCurrentPwd(''); setNewPwd(''); setPwdMsg(''); }}
              className="text-blue-200 hover:text-white hover:bg-blue-700"
              title="Cambiar contraseña"
            >
              <KeyRound className="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={logout}
              className="text-blue-200 hover:text-white hover:bg-blue-700"
              title="Cerrar sesión"
            >
              <LogOut className="w-4 h-4" />
            </Button>
            </div>
          </div>
        </div>
        {/* Change Password Dialog */}
        <AlertDialog open={showPasswordDialog} onOpenChange={setShowPasswordDialog}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Cambiar Contraseña</AlertDialogTitle>
              <AlertDialogDescription>
                Escribe tu contraseña actual y la nueva.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <div className="space-y-3 py-2">
              <div className="space-y-1">
                <label className="text-sm font-medium text-gray-700">Contraseña actual</label>
                <Input
                  type="password"
                  value={currentPwd}
                  onChange={(e) => setCurrentPwd(e.target.value)}
                  placeholder="Tu contraseña actual"
                  className="h-10"
                  disabled={pwdLoading}
                />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-gray-700">Nueva contraseña</label>
                <Input
                  type="password"
                  value={newPwd}
                  onChange={(e) => setNewPwd(e.target.value)}
                  placeholder="Mínimo 4 caracteres"
                  className="h-10"
                  minLength={4}
                  disabled={pwdLoading}
                />
              </div>
              {pwdMsg && (
                <p className={cn('text-sm', pwdMsg.includes('Error') || pwdMsg.includes('incorrecta') ? 'text-red-600' : 'text-green-600')}>
                  {pwdMsg}
                </p>
              )}
            </div>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => setShowPasswordDialog(false)}>Cancelar</AlertDialogCancel>
              <AlertDialogAction
                onClick={async () => {
                  setPwdLoading(true);
                  setPwdMsg('');
                  if (!currentPwd || !newPwd) {
                    setPwdMsg('Completa todos los campos');
                    setPwdLoading(false);
                    return;
                  }
                  if (newPwd.length < 4) {
                    setPwdMsg('La nueva contraseña debe tener al menos 4 caracteres');
                    setPwdLoading(false);
                    return;
                  }
                  const result = await changePassword(currentPwd, newPwd);
                  if (result.success) {
                    setPwdMsg('Contraseña cambiada exitosamente');
                    setTimeout(() => setShowPasswordDialog(false), 1500);
                  } else {
                    setPwdMsg(result.error || 'Error al cambiar');
                  }
                  setPwdLoading(false);
                }}
                disabled={pwdLoading}
                className="bg-blue-600 hover:bg-blue-700"
              >
                {pwdLoading ? 'Cambiando...' : 'Cambiar'}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        {/* ─── Progress Section ─── */}
        <section className="mb-6">
          <Card className="border-blue-200 overflow-hidden">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-lg font-semibold text-blue-900">Progreso del Álbum</h2>
                <span className="text-3xl font-bold text-blue-700">
                  {stats ? `${stats.uniqueOwned}` : '0'}
                  <span className="text-lg text-blue-500">/{TOTAL_STICKERS}</span>
                </span>
              </div>
              <div className="relative h-5 bg-blue-100 rounded-full overflow-hidden mb-2">
                <div
                  className="h-full bg-gradient-to-r from-blue-500 to-blue-400 rounded-full transition-all duration-1000 ease-out"
                  style={{ width: `${progressPercent}%` }}
                />
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-xs font-bold text-blue-800 drop-shadow-sm">
                    {progressPercent.toFixed(1)}%
                  </span>
                </div>
              </div>

              {/* Stats Cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4">
                <div className="flex items-center gap-2 p-3 rounded-lg bg-blue-50 border border-blue-100">
                  <div className="p-1.5 rounded-md bg-blue-500 text-white">
                    <Check className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs text-blue-600">Coleccionadas</p>
                    <p className="text-lg font-bold text-blue-800">{stats?.uniqueOwned ?? 0}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 p-3 rounded-lg bg-orange-50 border border-orange-100">
                  <div className="p-1.5 rounded-md bg-orange-500 text-white">
                    <XCircle className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs text-orange-600">Faltantes</p>
                    <p className="text-lg font-bold text-orange-800">{stats?.totalMissing ?? 0}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 p-3 rounded-lg bg-blue-50 border border-blue-100">
                  <div className="p-1.5 rounded-md bg-blue-500 text-white">
                    <Copy className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs text-blue-600">Repetidas</p>
                    <p className="text-lg font-bold text-blue-800">{stats?.totalDuplicates ?? 0}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 p-3 rounded-lg bg-purple-50 border border-purple-100">
                  <div className="p-1.5 rounded-md bg-purple-500 text-white">
                    <Star className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs text-purple-600">Equipos Listos</p>
                    <p className="text-lg font-bold text-purple-800">{stats?.teamsCompleted ?? 0}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* ─── Filter Bar ─── */}
        <section className="mb-6">
          <Card className="border-blue-200">
            <CardContent className="p-4">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    placeholder="Buscar por número o jugador..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-9"
                  />
                </div>
                <Select value={confederation} onValueChange={setConfederation}>
                  <SelectTrigger className="w-full sm:w-44">
                    <Filter className="w-4 h-4 mr-2" />
                    <SelectValue placeholder="Confederación" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todas</SelectItem>
                    <SelectItem value="CONCACAF">🟦 CONCACAF</SelectItem>
                    <SelectItem value="AFC">🟥 AFC</SelectItem>
                    <SelectItem value="CAF">🟩 CAF</SelectItem>
                    <SelectItem value="CONMEBOL">🟨 CONMEBOL</SelectItem>
                    <SelectItem value="OFC">🩵 OFC</SelectItem>
                    <SelectItem value="UEFA">🟪 UEFA</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-full sm:w-44">
                    <SelectValue placeholder="Estado" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todas</SelectItem>
                    <SelectItem value="collected">✅ Coleccionadas</SelectItem>
                    <SelectItem value="missing">❌ Faltantes</SelectItem>
                    <SelectItem value="duplicates">🔁 Repetidas</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* ─── Main Tabs ─── */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList className="grid w-full grid-cols-4 bg-blue-100 h-11">
            <TabsTrigger value="teams" className="text-xs sm:text-sm data-[state=active]:bg-blue-700 data-[state=active]:text-white">
              <Grid3X3 className="w-4 h-4 mr-1 hidden sm:inline" />
              Equipos
            </TabsTrigger>
            <TabsTrigger value="missing" className="text-xs sm:text-sm data-[state=active]:bg-orange-600 data-[state=active]:text-white">
              <List className="w-4 h-4 mr-1 hidden sm:inline" />
              Faltantes
            </TabsTrigger>
            <TabsTrigger value="duplicates" className="text-xs sm:text-sm data-[state=active]:bg-blue-600 data-[state=active]:text-white">
              <Copy className="w-4 h-4 mr-1 hidden sm:inline" />
              Repetidas
            </TabsTrigger>
            <TabsTrigger value="stats" className="text-xs sm:text-sm data-[state=active]:bg-purple-600 data-[state=active]:text-white">
              <BarChart3 className="w-4 h-4 mr-1 hidden sm:inline" />
              Estadísticas
            </TabsTrigger>
          </TabsList>

          {/* ─── Teams Tab ─── */}
          <TabsContent value="teams">
            <div className="space-y-3">
              {teamGroups.length === 0 && (
                <Card className="p-8 text-center text-gray-500">
                  No se encontraron figuritas con los filtros seleccionados
                </Card>
              )}
              {teamGroups.map(([teamCode, teamStickers]) => {
                const conf = getConfederation(teamCode);
                const teamName = teamStickers[0]?.team || teamCode;
                const flag = TEAM_FLAGS[teamCode] || '🏴';
                const owned = teamStickers.filter(s => s.userSticker?.owned && s.userSticker.quantity > 0).length;
                const total = teamStickers.length;
                const pct = total > 0 ? (owned / total) * 100 : 0;
                const isComplete = owned === total;
                const isExpanded = expandedTeam === teamCode;

                return (
                  <Card
                    key={teamCode}
                    className={cn(
                      'border-l-4 overflow-hidden transition-all',
                      getConfColor(conf),
                      isComplete && 'ring-2 ring-blue-400/50'
                    )}
                  >
                    <button
                      onClick={() => setExpandedTeam(isExpanded ? null : teamCode)}
                      className="w-full text-left"
                    >
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <span className="text-2xl">{flag}</span>
                            <div>
                              <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                                {teamName}
                                {isComplete && <Badge className="bg-blue-500 text-white text-xs">✓ Completo</Badge>}
                              </h3>
                              <p className="text-sm text-gray-500">
                                {owned}/{total} figuritas
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="hidden sm:block w-24">
                              <Progress value={pct} className={cn('h-2', isComplete ? '[&>div]:bg-blue-500' : '')} />
                            </div>
                            <span className={cn('text-sm font-bold min-w-[3rem] text-right', pct === 100 ? 'text-blue-600' : 'text-gray-600')}>
                              {pct.toFixed(0)}%
                            </span>
                            {isExpanded ? <ChevronUp className="w-5 h-5 text-gray-400" /> : <ChevronDown className="w-5 h-5 text-gray-400" />}
                          </div>
                        </div>
                      </CardContent>
                    </button>

                    {isExpanded && (
                      <div className="overflow-hidden">
                          <div className="px-4 pb-4">
                            <div className="border-t border-gray-100 pt-3">
                              <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-10 gap-2">
                                {teamStickers.map((sticker) => {
                                  const isOwned = sticker.userSticker?.owned && sticker.userSticker.quantity > 0;
                                  const qty = sticker.userSticker?.quantity ?? 0;
                                  const isDuplicate = qty > 1;
                                  const isUpdating = updating === sticker.id;

                                  return (
                                    <div key={sticker.id} className="relative">
                                      <button
                                        onClick={() => handleStickerAction(sticker.id, 'toggle')}
                                        className={cn(
                                          'relative aspect-[3/4] rounded-lg border-2 flex flex-col items-center justify-center p-1.5 transition-all hover:shadow-md active:scale-95 w-full',
                                          isOwned
                                            ? isComplete
                                              ? 'border-blue-400 bg-blue-50'
                                              : 'border-blue-300 bg-blue-50/50'
                                            : 'border-gray-200 bg-gray-50 hover:border-blue-300 hover:bg-blue-50/30',
                                          isUpdating && 'opacity-50 pointer-events-none'
                                        )}
                                      >
                                        {isDuplicate && (
                                          <Badge className="absolute -top-1.5 left-1/2 -translate-x-1/2 bg-orange-500 text-white text-[10px] px-1 min-w-[18px] h-[18px] flex items-center justify-center rounded-full z-10">
                                            x{qty}
                                          </Badge>
                                        )}
                                        <div className={cn('flex flex-col items-center gap-0.5', !isOwned && 'opacity-40')}>
                                          <span className={cn('text-[10px]', getTypeColor(sticker.type))}>
                                            {getTypeIcon(sticker.type)}
                                          </span>
                                          <span className="text-[10px] font-bold text-gray-600">#{sticker.number}</span>
                                          <span className="text-[9px] text-gray-500 text-center leading-tight truncate w-full">
                                            {sticker.type === 'badge' ? 'Escudo' : sticker.type === 'team_photo' ? 'Equipo' : sticker.player?.split(' ').pop() || sticker.player || ''}
                                          </span>
                                        </div>
                                        {isOwned && !isDuplicate && (
                                          <div className="absolute top-1 left-1 w-2.5 h-2.5 rounded-full bg-blue-600 flex items-center justify-center">
                                            <Check className="w-1.5 h-1.5 text-white" />
                                          </div>
                                        )}
                                      </button>
                                      {/* - button to remove */}
                                      {isOwned && (
                                        <button
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            handleStickerAction(sticker.id, 'toggle');
                                          }}
                                          className="absolute -bottom-1.5 -left-1.5 w-5 h-5 rounded-full bg-red-500 hover:bg-red-600 flex items-center justify-center text-white shadow-md transition-all z-10 hover:scale-110"
                                          title="Quitar una copia (−1)"
                                        >
                                          <Minus className="w-3 h-3" />
                                        </button>
                                      )}
                                      {/* + button for duplicates */}
                                      <button
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleStickerAction(sticker.id, 'add_duplicate');
                                        }}
                                        className={cn(
                                          'absolute -bottom-1.5 -right-1.5 w-5 h-5 rounded-full flex items-center justify-center text-white text-xs font-bold shadow-md transition-all z-10',
                                          isOwned
                                            ? 'bg-orange-500 hover:bg-orange-600 hover:scale-110'
                                            : 'bg-blue-600 hover:bg-blue-700 hover:scale-110'
                                        )}
                                        title={isOwned ? 'Agregar repetida (+1)' : 'Marcar como tenida'}
                                      >
                                        <Plus className="w-3 h-3" />
                                      </button>
                                    </div>
                                  );
                                })}
                              </div>
                              <div className="flex items-center justify-center gap-3 mt-3 flex-wrap">
                                <p className="text-xs text-gray-400 inline-flex items-center gap-1">
                                  <span className="w-3 h-3 rounded border border-blue-300 bg-blue-50 inline-block"></span>
                                  Click = marcar / desmarcar
                                </p>
                                <p className="text-xs text-gray-400 inline-flex items-center gap-1">
                                  <span className="w-3 h-3 rounded-full bg-blue-600 inline-block flex items-center justify-center text-white text-[8px] leading-none font-bold">+</span>
                                  Agregar
                                </p>
                                <p className="text-xs text-gray-400 inline-flex items-center gap-1">
                                  <span className="w-3 h-3 rounded-full bg-red-500 inline-block flex items-center justify-center text-white text-[8px] leading-none font-bold">-</span>
                                  Quitar
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                  </Card>
                );
              })}
            </div>
          </TabsContent>

          {/* ─── Missing Tab ─── */}
          <TabsContent value="missing">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <XCircle className="w-5 h-5 text-orange-500" />
                  Figuritas Faltantes
                  {stats && (
                    <Badge variant="secondary" className="bg-orange-100 text-orange-700">
                      {stats.totalMissing}
                    </Badge>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent className="max-h-[70vh] overflow-y-auto">
                {stats && stats.missingStickers.length === 0 && (
                  <p className="text-center text-gray-500 py-8">¡Felicidades! Tienes todas las figuritas 🎉</p>
                )}
                {/* Group by team */}
                {stats && (() => {
                  const missingByTeam = new Map<string, typeof stats.missingStickers>();
                  for (const s of stats.missingStickers) {
                    const key = `${s.teamCode}-${s.team}`;
                    if (!missingByTeam.has(key)) missingByTeam.set(key, []);
                    missingByTeam.get(key)!.push(s);
                  }
                  return Array.from(missingByTeam.entries()).map(([key, items]) => {
                    const [code, name] = key.split('-');
                    return (
                      <div key={key} className="mb-4">
                        <div className="flex items-center gap-2 mb-2 sticky top-0 bg-white py-1">
                          <span>{TEAM_FLAGS[code] || '🏴'}</span>
                          <span className="font-semibold text-sm text-gray-700">{name}</span>
                          <Badge variant="secondary" className="bg-orange-50 text-orange-600 text-xs">
                            {items.length} faltantes
                          </Badge>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1.5">
                          {items.map(s => (
                            <div
                              key={s.number}
                              className="flex items-center gap-2 p-2 rounded-md bg-gray-50 border border-gray-100"
                            >
                              <span className="text-xs font-bold text-gray-500 w-8">#{s.number}</span>
                              <span className={cn('text-xs', getTypeColor(s.type))}>
                                {getTypeIcon(s.type)}
                              </span>
                              <span className="text-sm text-gray-700 truncate">
                                {s.type === 'badge' ? 'Escudo' : s.type === 'team_photo' ? 'Foto del equipo' : s.player}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  });
                })()}
              </CardContent>
            </Card>
          </TabsContent>

          {/* ─── Duplicates Tab ─── */}
          <TabsContent value="duplicates">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Copy className="w-5 h-5 text-blue-500" />
                  Figuritas Repetidas
                  {stats && (
                    <Badge variant="secondary" className="bg-blue-100 text-blue-700">
                      {stats.duplicateStickers.length} tipos
                    </Badge>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent className="max-h-[70vh] overflow-y-auto">
                {stats && stats.duplicateStickers.length === 0 && (
                  <p className="text-center text-gray-500 py-8">No tienes figuritas repetidas</p>
                )}
                {stats && stats.duplicateStickers.map((s) => (
                  <div
                    key={s.number}
                    className="flex items-center justify-between p-3 mb-2 rounded-lg border border-blue-100 bg-blue-50/50 hover:bg-blue-50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-lg">{TEAM_FLAGS[s.teamCode] || '⭐'}</span>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm text-gray-700">#{s.number}</span>
                          <span className="text-sm text-gray-600">
                            {s.type === 'badge' ? 'Escudo' : s.type === 'team_photo' ? 'Foto equipo' : s.player}
                          </span>
                        </div>
                        <span className="text-xs text-gray-500">{s.team}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className="bg-blue-500 text-white">
                        ×{s.quantity}
                      </Badge>
                      <span className="text-xs text-blue-600 font-medium">
                        +{s.extras} extra{s.extras !== 1 ? 's' : ''}
                      </span>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          {/* ─── Stats Tab ─── */}
          <TabsContent value="stats">
            <div className="grid gap-4">
              {/* Confederation Stats */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">Por Confederación</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {(stats?.confStats ?? []).map((c) => (
                      <div key={c.confederation} className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div className={cn('w-3 h-3 rounded-full', getConfBg(c.confederation), `border-2 ${
                              c.confederation === 'CONCACAF' ? 'bg-blue-400 border-blue-500' :
                              c.confederation === 'AFC' ? 'bg-red-400 border-red-500' :
                              c.confederation === 'CAF' ? 'bg-green-400 border-green-500' :
                              c.confederation === 'CONMEBOL' ? 'bg-yellow-400 border-yellow-500' :
                              c.confederation === 'OFC' ? 'bg-cyan-400 border-cyan-500' :
                              'bg-purple-400 border-purple-500'
                            }`)} />
                            <span className="font-medium text-sm text-gray-700">{c.confederation}</span>
                          </div>
                          <div className="text-right">
                            <span className="text-sm font-bold text-gray-700">{c.owned}/{c.total}</span>
                            <span className="text-xs text-gray-500 ml-1">({c.percentage}%)</span>
                          </div>
                        </div>
                        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className={cn('h-full rounded-full transition-all duration-500', {
                              'bg-blue-500': c.confederation === 'CONCACAF',
                              'bg-red-500': c.confederation === 'AFC',
                              'bg-green-500': c.confederation === 'CAF',
                              'bg-yellow-500': c.confederation === 'CONMEBOL',
                              'bg-cyan-500': c.confederation === 'OFC',
                              'bg-purple-500': c.confederation === 'UEFA',
                            })}
                            style={{ width: `${c.percentage}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Team Stats */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">Por Equipo</CardTitle>
                </CardHeader>
                <CardContent className="max-h-96 overflow-y-auto">
                  <div className="space-y-2">
                    {(stats?.teamStats ?? [])
                      .sort((a, b) => parseFloat(b.percentage) - parseFloat(a.percentage))
                      .map((t) => {
                        const conf = getConfederation(t.code);
                        const flag = TEAM_FLAGS[t.code] || '🏴';
                        const pct = parseFloat(t.percentage);
                        return (
                          <div key={t.code} className="flex items-center gap-3">
                            <span className="text-lg w-7 text-center">{flag}</span>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between mb-0.5">
                                <span className="text-sm font-medium text-gray-700 truncate">{t.name}</span>
                                <span className="text-xs text-gray-500 ml-2">{t.owned}/{t.total}</span>
                              </div>
                              <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                <div
                                  className={cn('h-full rounded-full transition-all duration-500', pct === 100 ? 'bg-blue-500' : getConfBarColor(conf))}
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </CardContent>
              </Card>

              {/* Estimated stickers needed */}
              <Card className="border-dashed">
                <CardContent className="p-4 text-center">
                  <p className="text-sm text-gray-500 mb-1">Estimación basada en probabilidades simples</p>
                  <p className="text-2xl font-bold text-blue-700">
                    ~{stats ? Math.ceil(stats.totalMissing * (1 - stats.uniqueOwned / TOTAL_STICKERS + 0.05) + stats.totalMissing * 0.1) : 0}
                  </p>
                  <p className="text-xs text-gray-400">figuritas adicionales estimadas para completar</p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </main>

      {/* ─── Footer ─── */}
      <footer className="mt-auto border-t border-gray-200 bg-white/80 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 py-3 text-center text-xs text-gray-400">
          <p className="mb-1">Panini Mundial 2026 — Album Tracker · {TOTAL_STICKERS} figuritas · Hecho con ❤️</p>
          <p className="font-semibold text-gray-500">by <span className="text-blue-600">Oliver R</span> with <span className="text-indigo-500">GLM</span></p>
        </div>
      </footer>
    </div>
  );
}
