'use client';

import React, { useState } from 'react';
import { Trophy, UserPlus, LogIn, Eye, EyeOff, Loader2, Users, KeyRound, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useAuth } from '@/hooks/use-auth';
import { cn } from '@/lib/utils';

type AuthView = 'login' | 'register' | 'forgot';

export function AuthScreen() {
  const { login, register, resetPassword } = useAuth();
  const [view, setView] = useState<AuthView>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      if (view === 'login') {
        const result = await login(username, password);
        if (!result.success) setError(result.error || 'Error desconocido');
      } else if (view === 'register') {
        const result = await register(username, password, displayName || undefined);
        if (!result.success) setError(result.error || 'Error desconocido');
      } else if (view === 'forgot') {
        if (newPassword !== confirmPassword) {
          setError('Las contraseñas no coinciden');
          setLoading(false);
          return;
        }
        if (newPassword.length < 4) {
          setError('La nueva contraseña debe tener al menos 4 caracteres');
          setLoading(false);
          return;
        }
        const result = await resetPassword(username, newPassword);
        if (result.success) {
          setSuccess('Contraseña cambiada exitosamente! Ya puedes iniciar sesión.');
          setTimeout(() => {
            setView('login');
            setPassword('');
            setNewPassword('');
            setConfirmPassword('');
          }, 2000);
        } else {
          setError(result.error || 'Error desconocido');
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const switchView = (newView: AuthView) => {
    setView(newView);
    setError('');
    setSuccess('');
    setPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-blue-900 via-blue-800 to-indigo-900 p-4">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-amber-400/10 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-blue-400/10 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 shadow-lg shadow-amber-500/30 mb-4">
            <Trophy className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-white tracking-tight">
            Mundial 2026
          </h1>
          <p className="text-blue-200 text-sm mt-1">Mi Album Panini</p>
        </div>

        <Card className="border-0 shadow-2xl shadow-black/20 bg-white/95 backdrop-blur-sm">
          <CardHeader className="pb-4 text-center">
            <CardTitle className="text-xl text-gray-900">
              {view === 'login' && 'Iniciar Sesion'}
              {view === 'register' && 'Crear Cuenta'}
              {view === 'forgot' && 'Cambiar Contraseña'}
            </CardTitle>
            <CardDescription>
              {view === 'login' && 'Entra a tu album para ver tu coleccion'}
              {view === 'register' && 'Registrate para llevar tu propio album'}
              {view === 'forgot' && 'Escribe tu usuario y la nueva contraseña'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {error && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm mb-4">
                {error}
              </div>
            )}
            {success && (
              <div className="p-3 rounded-lg bg-green-50 border border-green-200 text-green-700 text-sm mb-4">
                {success}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {view !== 'forgot' ? (
                <>
                  {/* Username field */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Usuario</label>
                    <div className="relative">
                      <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <Input
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="Tu nombre de usuario"
                        className="pl-9 h-11"
                        required
                        minLength={3}
                        disabled={loading}
                      />
                    </div>
                  </div>

                  {/* Display name (register only) */}
                  {view === 'register' && (
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-gray-700">Nombre para mostrar (opcional)</label>
                      <Input
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        placeholder="Como quieres que te vean"
                        className="h-11"
                        disabled={loading}
                      />
                    </div>
                  )}

                  {/* Password */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Contraseña</label>
                    <div className="relative">
                      <LogIn className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <Input
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        type={showPassword ? 'text' : 'password'}
                        placeholder="Tu contraseña"
                        className="pl-9 pr-10 h-11"
                        required
                        minLength={4}
                        disabled={loading}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  {/* Forgot password view */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Usuario</label>
                    <div className="relative">
                      <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <Input
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="Tu nombre de usuario"
                        className="pl-9 h-11"
                        required
                        minLength={3}
                        disabled={loading}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Nueva Contraseña</label>
                    <div className="relative">
                      <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <Input
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        type={showNewPassword ? 'text' : 'password'}
                        placeholder="Nueva contraseña"
                        className="pl-9 pr-10 h-11"
                        required
                        minLength={4}
                        disabled={loading}
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPassword(!showNewPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      >
                        {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">Confirmar Nueva Contraseña</label>
                    <div className="relative">
                      <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <Input
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        type={showNewPassword ? 'text' : 'password'}
                        placeholder="Repite la nueva contraseña"
                        className="pl-9 h-11"
                        required
                        minLength={4}
                        disabled={loading}
                      />
                    </div>
                  </div>
                </>
              )}

              <Button
                type="submit"
                disabled={loading || !username || (view !== 'forgot' ? !password : (!newPassword || !confirmPassword))}
                className="w-full h-11 bg-gradient-to-r from-blue-700 to-blue-600 hover:from-blue-800 hover:to-blue-700 text-white font-semibold shadow-lg shadow-blue-500/25 transition-all"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                ) : view === 'login' ? (
                  <LogIn className="w-4 h-4 mr-2" />
                ) : view === 'register' ? (
                  <UserPlus className="w-4 h-4 mr-2" />
                ) : (
                  <KeyRound className="w-4 h-4 mr-2" />
                )}
                {loading ? 'Cargando...' : view === 'login' ? 'Entrar' : view === 'register' ? 'Registrarse' : 'Cambiar Contraseña'}
              </Button>
            </form>

            {/* Bottom links */}
            <div className="mt-5 text-center space-y-2">
              {view === 'forgot' && (
                <button
                  onClick={() => switchView('login')}
                  className="text-sm text-blue-600 hover:text-blue-800 font-medium transition-colors inline-flex items-center gap-1"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Volver al login
                </button>
              )}

              {view !== 'forgot' && (
                <>
                  <button
                    onClick={() => switchView(view === 'login' ? 'register' : 'login')}
                    className="text-sm text-blue-600 hover:text-blue-800 font-medium transition-colors"
                  >
                    {view === 'login'
                      ? 'No tienes cuenta? Registrate aqui'
                      : 'Ya tienes cuenta? Inicia sesion'}
                  </button>
                  {view === 'login' && (
                    <div>
                      <button
                        onClick={() => switchView('forgot')}
                        className="text-sm text-gray-500 hover:text-gray-700 transition-colors"
                      >
                        Olvidaste tu contraseña?
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </CardContent>
        </Card>

        <p className="text-center text-blue-300/60 text-xs mt-6">
          Cada usuario tiene su propio album independiente
        </p>
        <p className="text-center text-xs mt-2 font-semibold text-blue-200/80">
          by <span className="text-amber-300">Oliver R</span> with <span className="text-indigo-300">GLM</span>
        </p>
      </div>
    </div>
  );
}
