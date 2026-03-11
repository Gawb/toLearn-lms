import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from '@presentation/context/AuthContext';
import { useLoginViewModel } from '@presentation/hooks/useLoginViewModel';
import { Button } from '@presentation/components/ui/Button';
import { Input } from '@presentation/components/ui/Input';
import { AppIcons } from '@presentation/assets/icons/AppIcons';
import { useLanguage } from '@presentation/context/LanguageContext';

export default function LoginPage() {
  const { t } = useLanguage();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const { login: saveSession } = useAuth();
  const { login: performLogin, loading, error } = useLoginViewModel();

  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const authData = await performLogin(email, password);

    if (authData) {
      // 1. Save session (updates Context)
      saveSession(authData.access_token, authData.role, authData.userId);

      // 2. Small delay to allow state to settle and animation to play out (optional polish)
      // This prevents the "flash" of the login page re-rendering before the route change
      setTimeout(() => {
        navigate('/');
      }, 100);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center text-white p-4 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-[100px] -z-10 animate-pulse-slow"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-[100px] -z-10 animate-pulse-slow" style={{ animationDelay: '1s' }}></div>

      <div className="bg-background-card/60 backdrop-blur-xl p-10 rounded-2xl shadow-2xl w-full max-w-md border border-white/10 animate-fade-in-up relative z-10">
        <h2 className="text-3xl font-bold text-center mb-6 text-primary flex items-center justify-center gap-3">
          {AppIcons.ROCKET}
          {t.AUTH.LOGIN_TITLE}
        </h2>

        {error && (
          <div className="bg-red-500/10 border border-red-500/50 text-red-500 p-3 rounded-lg mb-6 text-sm text-center flex items-center justify-center gap-2">
            {AppIcons.WARNING} {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <Input
            label={t.AUTH.EMAIL}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@lms.com"
            required
            autoFocus
          />

          <Input
            label={t.AUTH.PASSWORD}
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required
          />

          <Button
            type="submit"
            isLoading={loading}
            variant="primary"
            className="w-full py-3 text-lg shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all duration-300"
          >
            {loading ? t.COMMON.LOADING : t.AUTH.LOGIN_BTN}
          </Button>

          <div className="text-center mt-6 pt-4 border-t border-gray-700/50">
            <span className="text-gray-400">{t.AUTH.NO_ACCOUNT} </span>
            <Link to="/register" className="text-primary hover:text-primary-light font-semibold hover:underline transition-all">
              {t.AUTH.REGISTER_BTN}
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}