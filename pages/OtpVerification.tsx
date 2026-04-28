import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useLocation, useNavigate } from 'react-router-dom';
import { ShieldCheck, ArrowRight, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const OtpVerification: React.FC = () => {
  const { verifyRegistrationOtp, verifyLoginOtp } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [otp, setOtp] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // We expect state to contain { email, type: 'LOGIN' | 'REGISTRATION', from: string }
  const state = location.state as { email: string; type: 'LOGIN' | 'REGISTRATION'; from?: string };
  const email = state?.email;
  const type = state?.type;

  if (!email || !type) {
    navigate('/login', { replace: true });
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (otp.length !== 6) {
      setError('OTP must be exactly 6 digits.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (type === 'REGISTRATION') {
        const success = await verifyRegistrationOtp(email, otp);
        if (success) {
          toast.success('Email verified successfully! You are now logged in.');
          navigate('/dashboard', { replace: true });
        }
      } else if (type === 'LOGIN') {
        const success = await verifyLoginOtp(email, otp);
        if (success) {
          toast.success('Login successful!');
          const from = state.from || '/dashboard';
          navigate(from, { replace: true });
        }
      }
    } catch (err: any) {
      const errorMsg = err?.message || 'Verification failed. Please check the OTP and try again.';
      setError(errorMsg);
      toast.error(errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-1 bg-blue-600" />
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <h1 className="text-3xl font-serif text-slate-900 mb-2">Verification Required</h1>
          <p className="text-slate-500">
            We have sent a 6-digit verification code to <br />
            <span className="font-semibold text-slate-700">{email}</span>
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden">
          <form onSubmit={handleSubmit} className="p-8 space-y-6">
            {error && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="p-4 bg-red-50 border border-red-100 rounded-xl flex items-center gap-3 text-red-600 text-sm"
              >
                <AlertCircle className="w-5 h-5 shrink-0" />
                {error}
              </motion.div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 text-center">
                Enter 6-Digit Code
              </label>
              <input
                required
                type="text"
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                className="w-full bg-slate-50 border-2 border-slate-100 rounded-xl px-4 py-4 focus:border-blue-500 outline-none transition-all text-2xl tracking-[0.5em] text-center font-mono"
                placeholder="------"
              />
            </div>

            <button
              disabled={isSubmitting || otp.length !== 6}
              type="submit"
              className="w-full py-4 bg-blue-950 text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-blue-900 transition-all shadow-xl shadow-blue-900/10 disabled:opacity-50"
            >
              {isSubmitting ? (
                <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
              ) : (
                <>Verify & Continue <ArrowRight className="w-4 h-4" /></>
              )}
            </button>
          </form>
        </div>
      </motion.div>
    </div>
  );
};

export default OtpVerification;
