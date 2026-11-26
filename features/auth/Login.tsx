'use client';

import { useEffect, useRef, useState, SubmitEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';
import { apiClient, fetchCurrentUser } from '@/lib/api-client';
import { getErrorMessage } from '@/lib/utils';
import { useAuthStore } from '@/stores/auth.store';
import { AuthShell } from '@/features/auth/components/auth-shell';
import { AuthInput } from '@/features/auth/components/auth-input';
import {
    IconMail,
    IconLock,
    IconEye,
    IconEyeOff,
    IconGoogle,
    IconArrowRight,
    IconGraduationCap,
    IconChevronDown,
    IconCheck,
} from '@/components/shared/icons';

const ROLE_OPTIONS = [
    { value: 'HW', label: 'Healthcare Worker' },
    { value: 'HS', label: 'Healthcare Student' },
] as const;

const Login = () => {
    const router = useRouter();
    const [identifier, setIdentifier] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState<'HW' | 'HS'>('HW');
    const [isRoleMenuOpen, setIsRoleMenuOpen] = useState(false);
    const roleMenuRef = useRef<HTMLDivElement>(null);
    const [showPassword, setShowPassword] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (!isRoleMenuOpen) return;
        const handleClickOutside = (e: MouseEvent) => {
            if (roleMenuRef.current && !roleMenuRef.current.contains(e.target as Node)) {
                setIsRoleMenuOpen(false);
            }
        };
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setIsRoleMenuOpen(false);
        };
        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleEscape);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleEscape);
        };
    }, [isRoleMenuOpen]);

    const onSubmit = async (e: SubmitEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            const res = await apiClient.post<{ data: { accessToken: string } }>('/auth/login', { identifier, password, role });
            const { accessToken } = res.data.data;
            const user = await fetchCurrentUser(accessToken);
            useAuthStore.getState().setCredentials(user, accessToken);
            router.push('/dashboard');
        } catch (err) {
            toast.error(getErrorMessage(err, 'Invalid credentials'));
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <AuthShell
            badge="Worker portal"
            title="Welcome back"
            subtitle="Sign in to manage your jobs and schedule."
            switchPrompt="No account?"
            switchLabel="Sign up free"
            switchHref="/register"
            footer={
                <>
                    By signing in you agree to our <span className="text-landing-accent">Terms of Service</span> and{' '}
                    <span className="text-landing-accent">Privacy Policy</span>.
                </>
            }
        >
            <form onSubmit={onSubmit}>
                <AuthInput
                    label="Email or phone number"
                    icon={<IconMail className="h-4.5 w-4.5" />}
                    type="text"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="you@example.com"
                    autoComplete="username"
                    required
                />

                <AuthInput
                    label="Password"
                    icon={<IconLock className="h-4.5 w-4.5" />}
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    autoComplete="current-password"
                    required
                    rightSlot={
                        <Link href="/forgot-password" className="text-xs font-medium text-landing-accent hover:text-landing-accent-strong">
                            Forgot password?
                        </Link>
                    }
                    endAdornment={
                        <button
                            type="button"
                            onClick={() => setShowPassword((v) => !v)}
                            className="cursor-pointer text-landing-ink-soft hover:text-landing-ink"
                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                        >
                            {showPassword ? <IconEyeOff className="h-4.5 w-4.5" /> : <IconEye className="h-4.5 w-4.5" />}
                        </button>
                    }
                />

                <div className="mb-4" ref={roleMenuRef}>
                    <span className="mb-1.5 flex items-center justify-between text-sm font-medium text-landing-ink">Select role</span>
                    <div className="relative">
                        <button
                            type="button"
                            onClick={() => setIsRoleMenuOpen((v) => !v)}
                            aria-haspopup="listbox"
                            aria-expanded={isRoleMenuOpen}
                            className="flex w-full cursor-pointer items-center gap-2 rounded-xl bg-landing-bg-alt px-3.5 py-2.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-landing-accent/40"
                        >
                            <span className="text-landing-ink-soft">
                                <IconGraduationCap className="h-4.5 w-4.5" />
                            </span>
                            <span className="flex-1 text-sm text-landing-ink">{ROLE_OPTIONS.find((o) => o.value === role)?.label}</span>
                            <IconChevronDown
                                className={`h-4.5 w-4.5 text-landing-ink-soft transition-transform ${isRoleMenuOpen ? 'rotate-180' : ''}`}
                            />
                        </button>

                        {isRoleMenuOpen && (
                            <div
                                role="listbox"
                                className="absolute z-10 mt-1.5 w-full overflow-hidden rounded-xl border border-landing-border bg-white py-1 shadow-lg shadow-landing-ink/10"
                            >
                                {ROLE_OPTIONS.map((opt) => (
                                    <button
                                        key={opt.value}
                                        type="button"
                                        role="option"
                                        aria-selected={role === opt.value}
                                        onClick={() => {
                                            setRole(opt.value);
                                            setIsRoleMenuOpen(false);
                                        }}
                                        className={`flex w-full cursor-pointer items-center justify-between px-3.5 py-2.5 text-left text-sm hover:bg-landing-bg-alt ${role === opt.value ? 'font-medium text-landing-accent' : 'text-landing-ink'
                                            }`}
                                    >
                                        {opt.label}
                                        {role === opt.value && <IconCheck className="h-4 w-4" />}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="mt-5 flex w-full items-center justify-center gap-1.5 cursor-pointer rounded-full bg-landing-accent py-3 text-sm font-medium text-white hover:bg-landing-accent-strong disabled:opacity-50"
                >
                    {isSubmitting ? 'Signing in...' : 'Sign in'}
                    {!isSubmitting && <IconArrowRight className="h-4 w-4" />}
                </button>

                <div className="my-5 flex items-center gap-3 text-[11px] text-landing-ink-soft">
                    <span className="h-px flex-1 bg-landing-border" />
                    or continue with
                    <span className="h-px flex-1 bg-landing-border" />
                </div>

                <a
                    href={`${process.env.NEXT_PUBLIC_API_URL}/auth/google?state=worker`}
                    className="flex w-full items-center justify-center gap-2.5 rounded-full bg-landing-bg-alt py-3 text-sm font-medium text-landing-ink hover:opacity-90"
                >
                    <IconGoogle className="h-4.5 w-4.5" /> Continue with Google
                </a>
            </form>
        </AuthShell>
    );

}

export default Login