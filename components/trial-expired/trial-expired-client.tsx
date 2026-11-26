'use client';

import { useState } from 'react';
import { useRazorpayPayment } from '@/hooks/useRazorpayPayment';
import { useRouter } from 'next/navigation';
import { Shield, CheckCircle, Lock, ArrowRight, Loader2, LogOut, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { logoutUser } from '@/app/actions/auth-actions';

const FEATURES = [
  'Unlimited document storage & family vault',
  'Nominee & trustee management',
  'Will creation & succession planning',
  'Emergency access protocols',
  'Insurance & investment tracking',
  'Special messages & digital legacy',
  'Health records & reminders',
  'Priority support',
];

interface Props {
  userEmail: string;
  userName: string;
}

export function TrialExpiredClient({ userEmail, userName }: Props) {
  const router = useRouter();
  const [started, setStarted] = useState(false);

  const { startPayment, loading, verifying, error, showThankYou } = useRazorpayPayment({
    plan: 'Annual Plan',
    price: 1000,
    currency: 'INR',
    userProfile: { name: userName, email: userEmail },
    onSuccess: () => {
      setTimeout(() => router.push('/dashboard'), 2000);
    },
  });

  const handleSubscribe = () => {
    setStarted(true);
    startPayment();
  };

  if (showThankYou) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#0a2642] to-[#1a4a7a] flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl p-10 text-center max-w-md w-full shadow-2xl">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="h-10 w-10 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Welcome aboard!</h2>
          <p className="text-gray-500">Your subscription is active. Redirecting to your dashboard…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a2642] to-[#1a4a7a] flex items-center justify-center p-4">
      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-0 bg-white rounded-2xl shadow-2xl overflow-hidden">

        {/* Left — branding & features */}
        <div className="bg-[#0a2642] text-white p-10 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center">
                <Shield className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-bold">Legacy Keeper</span>
            </div>

            <div className="mb-8">
              <div className="inline-flex items-center gap-2 bg-amber-500/20 text-amber-300 text-xs font-semibold px-3 py-1.5 rounded-full mb-4">
                <Lock className="h-3 w-3" /> Trial Period Ended
              </div>
              <h1 className="text-3xl font-bold leading-tight mb-3">
                Your 14-day free trial has ended
              </h1>
              <p className="text-white/70 text-sm leading-relaxed">
                Continue protecting your family's legacy. Subscribe now to keep full access to all your data and features.
              </p>
            </div>

            <ul className="space-y-3">
              {FEATURES.map((f) => (
                <li key={f} className="flex items-center gap-3 text-sm text-white/80">
                  <CheckCircle className="h-4 w-4 text-green-400 flex-shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
          </div>

          <p className="text-white/40 text-xs mt-8">
            Your data is safe and will be restored immediately after payment.
          </p>
        </div>

        {/* Right — payment CTA */}
        <div className="p-10 flex flex-col justify-center">
          <div className="mb-8">
            <p className="text-sm text-gray-500 mb-1">Continuing as</p>
            <p className="font-semibold text-gray-800">{userName || userEmail}</p>
            <p className="text-sm text-gray-400">{userEmail}</p>
          </div>

          {/* Pricing card */}
          <div className="border-2 border-[#0a2642] rounded-xl p-6 mb-6 relative">
            <div className="absolute -top-3 left-6">
              <span className="bg-[#0a2642] text-white text-xs font-bold px-3 py-1 rounded-full">
                BEST VALUE
              </span>
            </div>
            <div className="flex items-end gap-2 mb-1">
              <span className="text-4xl font-bold text-gray-900">₹1,000</span>
              <span className="text-gray-400 mb-1">/ year</span>
            </div>
            <p className="text-sm text-gray-500 mb-4">
              That's just <span className="font-semibold text-gray-700">₹83/month</span> — less than a cup of coffee
            </p>
            <ul className="space-y-2 text-sm text-gray-600">
              <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-500" /> Full access to all features</li>
              <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-500" /> All your existing data restored</li>
              <li className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-500" /> Secure payment via Razorpay</li>
            </ul>
          </div>

          {error && !loading && !verifying && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
              {error}
            </div>
          )}

          <Button
            onClick={handleSubscribe}
            disabled={loading || verifying}
            className="w-full bg-[#0a2642] hover:bg-[#0a2642]/90 text-white h-12 text-base font-semibold rounded-xl"
          >
            {loading || verifying ? (
              <><Loader2 className="h-5 w-5 mr-2 animate-spin" />
                {verifying ? 'Verifying payment…' : 'Opening payment…'}
              </>
            ) : (
              <>Subscribe for ₹1,000/year <ArrowRight className="h-5 w-5 ml-2" /></>
            )}
          </Button>

          {started && error?.includes('closed') && (
            <Button variant="outline" onClick={handleSubscribe} className="w-full mt-3 h-11">
              Retry Payment
            </Button>
          )}

          <p className="text-center text-xs text-gray-400 mt-4">
            Secured by Razorpay · UPI, Cards, Net Banking accepted
          </p>

          {/* Divider */}
          <div className="flex items-center gap-3 my-4">
            <div className="flex-1 h-px bg-gray-100" />
            <span className="text-xs text-gray-400">or</span>
            <div className="flex-1 h-px bg-gray-100" />
          </div>

          {/* Home / logout options */}
          <div className="space-y-2">
            <a href="/" className="flex items-center justify-center gap-2 w-full h-10 rounded-xl border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 transition-colors">
              <Home className="h-4 w-4" />
              Go to Home — Create account or Login
            </a>
            <form action={logoutUser}>
              <button type="submit"
                className="flex items-center justify-center gap-2 w-full h-10 rounded-xl text-sm text-gray-400 hover:text-gray-600 transition-colors">
                <LogOut className="h-4 w-4" />
                Sign out of this account
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
