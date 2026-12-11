// VerifyEmailPage.jsx - Dedicated production-grade OTP email verification screen

import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Background from '../components/Background';

export default function VerifyEmailPage() {
    const [searchParams] = useSearchParams();
    const location = useLocation();
    const navigate = useNavigate();
    const { verifyEmail, resendOTP } = useAuth();

    // Retrieve email from URL search params or navigation state
    const initialEmail = searchParams.get('email') || location.state?.email || '';
    const [email, setEmail] = useState(initialEmail);
    const [isEditingEmail, setIsEditingEmail] = useState(!initialEmail);

    // 6-digit OTP state array
    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const inputRefs = useRef([]);

    // UI state
    const [error, setError] = useState('');
    const [successMsg, setSuccessMsg] = useState(location.state?.message || '');
    const [loading, setLoading] = useState(false);
    const [resendLoading, setResendLoading] = useState(false);
    const [verifiedSuccess, setVerifiedSuccess] = useState(false);

    // Resend cooldown timer (60 seconds)
    const [cooldown, setCooldown] = useState(60);

    // Auto-focus first input on mount
    useEffect(() => {
        if (inputRefs.current[0] && !isEditingEmail) {
            inputRefs.current[0].focus();
        }
    }, [isEditingEmail]);

    // Handle cooldown timer countdown
    useEffect(() => {
        if (cooldown <= 0) return;
        const timer = setInterval(() => {
            setCooldown((prev) => prev - 1);
        }, 1000);
        return () => clearInterval(timer);
    }, [cooldown]);

    // Handle single digit change
    const handleChange = (index, value) => {
        // Only accept digits
        const cleanVal = value.replace(/\D/g, '');
        if (!cleanVal && value !== '') return;

        const char = cleanVal.slice(-1); // Take the last entered character
        const newOtp = [...otp];
        newOtp[index] = char;
        setOtp(newOtp);
        setError('');

        // Move to next input box if a digit was entered
        if (char && index < 5) {
            inputRefs.current[index + 1]?.focus();
        }
    };

    // Handle key navigation and backspace
    const handleKeyDown = (index, e) => {
        if (e.key === 'Backspace') {
            if (!otp[index] && index > 0) {
                // If current box is empty, move to previous box and clear it
                const newOtp = [...otp];
                newOtp[index - 1] = '';
                setOtp(newOtp);
                inputRefs.current[index - 1]?.focus();
            } else {
                const newOtp = [...otp];
                newOtp[index] = '';
                setOtp(newOtp);
            }
        } else if (e.key === 'ArrowLeft' && index > 0) {
            inputRefs.current[index - 1]?.focus();
        } else if (e.key === 'ArrowRight' && index < 5) {
            inputRefs.current[index + 1]?.focus();
        }
    };

    // Handle pasting 6 digits from clipboard
    const handlePaste = (e) => {
        e.preventDefault();
        const pastedData = e.clipboardData.getData('text').trim();
        const digits = pastedData.replace(/\D/g, '').slice(0, 6);

        if (!digits) return;

        const newOtp = [...otp];
        for (let i = 0; i < 6; i++) {
            newOtp[i] = digits[i] || '';
        }
        setOtp(newOtp);
        setError('');

        // Focus the next empty slot or the last digit
        const nextIndex = Math.min(digits.length, 5);
        inputRefs.current[nextIndex]?.focus();
    };

    // Verify OTP submit handler
    const handleVerify = async (e) => {
        if (e) e.preventDefault();
        const code = otp.join('');

        if (!email.trim()) {
            setError('Please enter the email address to verify.');
            setIsEditingEmail(true);
            return;
        }

        if (code.length !== 6) {
            setError('Please enter all 6 digits of the verification code.');
            return;
        }

        setError('');
        setSuccessMsg('');
        setLoading(true);

        try {
            await verifyEmail(email.trim().toLowerCase(), code);
            setVerifiedSuccess(true);
            setSuccessMsg('Email verified successfully! Redirecting to your dashboard...');

            // Seamless auto-redirect to dashboard after 1.2 seconds
            setTimeout(() => {
                navigate('/dashboard', { replace: true });
            }, 1200);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Verification failed. Please check the code and try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    // Resend code handler
    const handleResend = async () => {
        if (cooldown > 0 || resendLoading) return;

        if (!email.trim()) {
            setError('Please specify your email address.');
            setIsEditingEmail(true);
            return;
        }

        setError('');
        setSuccessMsg('');
        setResendLoading(true);

        try {
            const data = await resendOTP(email.trim().toLowerCase());
            setSuccessMsg(data.message || 'A fresh 6-digit verification code has been sent to your email.');
            setCooldown(60); // Reset 60s cooldown
            setOtp(['', '', '', '', '', '']); // Clear input boxes
            inputRefs.current[0]?.focus();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Failed to resend code. Please try again later.'
            );
            // If backend returned remaining seconds for cooldown
            if (err.response?.data?.secondsLeft) {
                setCooldown(err.response.data.secondsLeft);
            }
        } finally {
            setResendLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4 relative">
            <Background />

            <div className="w-full max-w-md animate-scale-in z-10 py-8">
                {/* Brand Header */}
                <div className="text-center mb-8">
                    <Link to="/" className="inline-flex items-center gap-2 text-3xl font-bold bg-gradient-to-r from-teal-400 to-cyan-400 bg-clip-text text-transparent">
                        <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-teal-400 to-cyan-500 flex items-center justify-center text-slate-950 font-black text-sm">
                            N
                        </span>
                        NeoFlow
                    </Link>
                </div>

                <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800 p-8 rounded-2xl shadow-2xl">
                    {/* Mail Icon */}
                    <div className="w-14 h-14 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-teal-500/20 to-cyan-500/20 border border-teal-500/30 flex items-center justify-center text-teal-400">
                        {verifiedSuccess ? (
                            <svg className="w-7 h-7 text-teal-400 animate-scale-in" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                            </svg>
                        ) : (
                            <svg className="w-7 h-7 text-teal-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                            </svg>
                        )}
                    </div>

                    <div className="text-center mb-6">
                        <h2 className="text-white text-2xl font-semibold">
                            {verifiedSuccess ? 'Email Verified!' : 'Check your email'}
                        </h2>
                        <p className="text-slate-400 mt-2 text-sm">
                            {verifiedSuccess ? (
                                'Your account has been verified. Welcome to NeoFlow!'
                            ) : (
                                <>
                                    We sent a 6-digit verification code to
                                    <br />
                                    <span className="text-white font-medium inline-flex items-center gap-1.5 mt-1">
                                        {isEditingEmail ? (
                                            <input
                                                type="email"
                                                value={email}
                                                onChange={(e) => setEmail(e.target.value)}
                                                className="bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1 text-sm text-white focus:outline-none focus:ring-1 focus:ring-teal-500"
                                                placeholder="Enter email"
                                                autoFocus
                                            />
                                        ) : (
                                            <span>{email || 'your email'}</span>
                                        )}
                                        <button
                                            type="button"
                                            onClick={() => setIsEditingEmail(!isEditingEmail)}
                                            className="text-xs text-teal-400 hover:text-teal-300 underline font-normal ml-1"
                                        >
                                            {isEditingEmail ? 'Done' : 'Change'}
                                        </button>
                                    </span>
                                </>
                            )}
                        </p>
                    </div>

                    {/* Status Alerts */}
                    {error && (
                        <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-xl flex items-start gap-3">
                            <svg className="w-5 h-5 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <span className="flex-1">{error}</span>
                        </div>
                    )}

                    {successMsg && !error && (
                        <div className="mb-6 p-4 bg-teal-500/10 border border-teal-500/20 text-teal-300 text-sm rounded-xl flex items-start gap-3">
                            <svg className="w-5 h-5 shrink-0 mt-0.5 text-teal-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                            <span className="flex-1">{successMsg}</span>
                        </div>
                    )}

                    {!verifiedSuccess && (
                        <form onSubmit={handleVerify} className="space-y-6">
                            {/* 6 Digit Input Boxes */}
                            <div>
                                <label className="block text-slate-300 text-xs font-medium uppercase tracking-wider text-center mb-3">
                                    Enter 6-Digit Code
                                </label>
                                <div className="flex justify-center gap-2 sm:gap-3" onPaste={handlePaste}>
                                    {otp.map((digit, index) => (
                                        <input
                                            key={index}
                                            ref={(el) => (inputRefs.current[index] = el)}
                                            type="text"
                                            inputMode="numeric"
                                            pattern="[0-9]*"
                                            maxLength={1}
                                            value={digit}
                                            onChange={(e) => handleChange(index, e.target.value)}
                                            onKeyDown={(e) => handleKeyDown(index, e)}
                                            className={`w-11 h-14 sm:w-12 sm:h-14 text-center text-xl font-mono font-bold rounded-xl bg-slate-800/70 border text-white transition-all focus:outline-none ${digit
                                                    ? 'border-teal-500 ring-2 ring-teal-500/30'
                                                    : 'border-slate-700 focus:border-teal-500/50 focus:ring-2 focus:ring-teal-500/40'
                                                }`}
                                            disabled={loading}
                                        />
                                    ))}
                                </div>
                                <p className="text-center text-xs text-slate-500 mt-2">
                                    Expires in 10 minutes
                                </p>
                            </div>

                            {/* Verify Button */}
                            <button
                                type="submit"
                                disabled={loading || otp.join('').length !== 6}
                                className="w-full py-3.5 bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-400 hover:to-cyan-400 text-white font-semibold rounded-xl transition-all duration-300 shadow-lg shadow-teal-500/20 active:scale-[0.98] font-sans disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                            >
                                {loading ? (
                                    <>
                                        <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                        </svg>
                                        <span>Verifying Code...</span>
                                    </>
                                ) : (
                                    <span>Verify Email</span>
                                )}
                            </button>

                            {/* Resend Code Section */}
                            <div className="text-center pt-2">
                                <p className="text-sm text-slate-400">
                                    Didn't receive the email?{' '}
                                    {cooldown > 0 ? (
                                        <span className="text-slate-500 font-medium">
                                            Resend in {cooldown}s
                                        </span>
                                    ) : (
                                        <button
                                            type="button"
                                            onClick={handleResend}
                                            disabled={resendLoading}
                                            className="text-teal-400 hover:text-teal-300 font-medium transition-colors disabled:opacity-50 underline inline-flex items-center gap-1.5"
                                        >
                                            {resendLoading && (
                                                <svg className="animate-spin h-3.5 w-3.5 text-teal-400" fill="none" viewBox="0 0 24 24">
                                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                                </svg>
                                            )}
                                            Resend Code
                                        </button>
                                    )}
                                </p>
                            </div>
                        </form>
                    )}

                    <div className="mt-8 pt-6 border-t border-slate-800 text-center">
                        <Link
                            to="/login"
                            className="text-sm text-slate-400 hover:text-slate-300 transition-colors inline-flex items-center gap-1.5"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                            </svg>
                            Back to log in
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
