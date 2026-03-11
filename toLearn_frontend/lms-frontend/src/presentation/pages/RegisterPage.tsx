import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import Toast from '@presentation/components/Toast';
import { useLanguage } from '@presentation/context/LanguageContext';
import { AppIcons } from '@presentation/assets/icons/AppIcons';
import { Input } from '@presentation/components/ui/Input';
import { Button } from '@presentation/components/ui/Button';
import { useRegisterViewModel } from '@presentation/hooks/useRegisterViewModel';
import { Check, ShieldCheck } from "lucide-react";

export default function RegisterPage() {
    const { t } = useLanguage();
    const navigate = useNavigate();
    const { register, loading, error: apiError } = useRegisterViewModel();

    const [formData, setFormData] = useState({ firstName: "", lastName: "", email: "", password: "" });
    const [toastOpen, setToastOpen] = useState(false);
    const [passwordStrength, setPasswordStrength] = useState(0);

    // Password Strength Logic
    useEffect(() => {
        const pass = formData.password;
        let score = 0;
        if (pass.length > 5) score += 1;
        if (pass.length > 8) score += 1;
        if (/[A-Z]/.test(pass)) score += 1;
        if (/[0-9]/.test(pass)) score += 1;
        if (/[^A-Za-z0-9]/.test(pass)) score += 1;
        setPasswordStrength(score);
    }, [formData.password]);

    const getStrengthColor = () => {
        if (passwordStrength <= 2) return "bg-red-500";
        if (passwordStrength <= 3) return "bg-yellow-500";
        return "bg-green-500";
    };

    const getStrengthLabel = () => {
        if (formData.password.length === 0) return "";
        if (passwordStrength <= 2) return t.AUTH.WEAK;
        if (passwordStrength <= 3) return t.AUTH.MEDIUM;
        return t.AUTH.STRONG;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        const success = await register(formData.firstName, formData.lastName, formData.email, formData.password);

        if (success) {
            setToastOpen(true);
            setTimeout(() => navigate("/login"), 3000);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-background text-white p-4 relative overflow-hidden">
            {/* Background decoration */}
            <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-primary/10 rounded-full blur-[100px] -z-10 animate-pulse-slow"></div>
            <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-[100px] -z-10 animate-pulse-slow" style={{ animationDelay: '1s' }}></div>

            <div className="bg-background-card/60 backdrop-blur-xl p-10 rounded-2xl shadow-2xl w-full max-w-md border border-white/10 animate-fade-in-up relative z-10">
                <h2 className="text-3xl font-bold text-center mb-2 text-primary flex items-center justify-center gap-2">
                    {AppIcons.ROCKET}
                    {t.AUTH.REGISTER_TITLE}
                </h2>
                <p className="text-center text-gray-400 mb-8 text-sm">{t.AUTH.REGISTER_DESC}</p>

                {apiError && (
                    <div className="bg-red-500/10 border border-red-500/50 text-red-500 p-3 rounded-lg mb-6 text-sm text-center flex items-center justify-center gap-2 animate-shake">
                        {AppIcons.WARNING} {apiError}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="relative group">
                        <Input
                            label={t.AUTH.FIRST_NAME}
                            type="text"
                            value={formData.firstName}
                            onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                            required
                            autoFocus
                            placeholder="John"
                        />
                        {formData.firstName.length > 2 && (
                            <div className="absolute right-3 top-[38px] text-green-500 animate-fade-in">
                                <Check size={18} />
                            </div>
                        )}
                    </div>

                    <div className="relative group">
                        <Input
                            label={t.AUTH.LAST_NAME}
                            type="text"
                            value={formData.lastName}
                            onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                            required
                            placeholder="Doe"
                        />
                        {formData.lastName.length > 2 && (
                            <div className="absolute right-3 top-[38px] text-green-500 animate-fade-in">
                                <Check size={18} />
                            </div>
                        )}
                    </div>

                    <div className="relative group">
                        <Input
                            label={t.AUTH.EMAIL}
                            type="email"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            required
                            placeholder="john@example.com"
                        />
                        {formData.email.includes('@') && formData.email.includes('.') && (
                            <div className="absolute right-3 top-[38px] text-green-500 animate-fade-in">
                                <Check size={18} />
                            </div>
                        )}
                    </div>

                    <div>
                        <div className="relative">
                            <Input
                                label={t.AUTH.PASSWORD}
                                type="password"
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                required
                                placeholder="Min 6 characters"
                            />
                            {passwordStrength >= 4 && (
                                <div className="absolute right-3 top-[38px] text-green-500 animate-fade-in">
                                    <ShieldCheck size={18} />
                                </div>
                            )}
                        </div>

                        {/* Password Strength Meter */}
                        {formData.password.length > 0 && (
                            <div className="mt-2 space-y-1 animate-fade-in">
                                <div className="h-1 w-full bg-gray-700 rounded-full overflow-hidden">
                                    <div
                                        className={`h-full transition-all duration-500 ${getStrengthColor()}`}
                                        style={{ width: `${(passwordStrength / 5) * 100}%` }}
                                    />
                                </div>
                                <div className="flex justify-between text-xs text-gray-500">
                                    <span>{t.AUTH.SECURITY}<span className={`font-bold ${passwordStrength >= 4 ? 'text-green-500' : 'text-gray-400'}`}>{getStrengthLabel()}</span></span>
                                </div>
                            </div>
                        )}
                    </div>

                    <Button
                        type="submit"
                        isLoading={loading}
                        className="w-full py-3 text-lg shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all duration-300 mt-4"
                        variant="primary"
                    >
                        {loading ? t.COMMON.LOADING : t.AUTH.REGISTER_BTN}
                    </Button>
                </form>

                <div className="text-center mt-8 pt-6 border-t border-white/5">
                    <span className="text-gray-400">{t.AUTH.ALREADY_HAS_ACCOUNT} </span>
                    <Link to="/login" className="text-primary hover:text-primary-light font-semibold hover:underline transition-all">
                        {t.AUTH.LOGIN_BTN}
                    </Link>
                </div>
            </div>

            <Toast
                isOpen={toastOpen}
                onClose={() => { setToastOpen(false); navigate("/login"); }}
                message={t.AUTH.REGISTER_SUCCESS}
                type="success"
            />
        </div>
    );
}