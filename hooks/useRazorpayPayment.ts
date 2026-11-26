import { useState } from "react";

interface RazorpayPaymentArgs {
  plan: string;
  price: number | string;
  currency: string;
  userProfile: { name?: string; email?: string; phone?: string } | null;
  onSuccess?: () => void;
  onError?: (msg: string) => void;
}

export function useRazorpayPayment({
  plan,
  price,
  currency,
  userProfile,
  onSuccess,
  onError,
}: RazorpayPaymentArgs) {
  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showThankYou, setShowThankYou] = useState(false);

  const loadRazorpayScript = () => {
    return new Promise((resolve, reject) => {
      if (typeof window !== "undefined" && (window as any).Razorpay) {
        resolve(true);
        return;
      }
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => reject("Razorpay SDK failed to load");
      document.body.appendChild(script);
    });
  };

  const startPayment = async () => {
    setLoading(true);
    setError(null);
    try {
      await loadRazorpayScript();
      
      console.log('[PAYMENT] Creating order...');
      const response = await fetch("/registration/api", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan, price: Number(price), currency }),
      });
      
      const data = await response.json();
      console.log('[PAYMENT] Order response:', { success: data.success, orderId: data.orderId });
      
      if (!data.success) {
        const errorMsg = data.details || data.error || "Failed to create order";
        console.error('[PAYMENT] Order creation failed:', errorMsg);
        setError(errorMsg);
        setLoading(false);
        if (onError) onError(errorMsg);
        return;
      }
      
      console.log('[PAYMENT] Opening Razorpay checkout...');
      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!,
        amount: data.amount,
        currency: data.currency,
        name: "Legacy Keeper",
        description: `Subscribe to ${plan} plan`,
        order_id: data.orderId,
        handler: function (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) {
          console.log('[PAYMENT] Payment successful, verifying...');
          console.log('[PAYMENT] Payment response:', {
            order_id: response.razorpay_order_id,
            payment_id: response.razorpay_payment_id,
            signature: response.razorpay_signature?.substring(0, 20) + '...',
          });
          
          setVerifying(true);
          setError(null);
          
          fetch("/registration/api", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              order_id: response.razorpay_order_id,
              payment_id: response.razorpay_payment_id,
              signature: response.razorpay_signature,
              plan: plan,
            }),
          })
            .then((res) => {
              console.log('[PAYMENT] Verification response status:', res.status);
              return res.json();
            })
            .then((verifyData) => {
              console.log('[PAYMENT] Verification response:', verifyData);
              setVerifying(false);
              if (verifyData.success) {
                console.log('[PAYMENT] Payment verified successfully!');
                setShowThankYou(true);
                if (onSuccess) onSuccess();
              } else {
                const errorMsg = verifyData.error || "Payment verification failed. Please contact support.";
                console.error('[PAYMENT] Verification failed:', verifyData);
                setError(errorMsg);
                if (onError) onError(errorMsg);
              }
            })
            .catch((err) => {
              console.error('[PAYMENT] Verification error:', err);
              setVerifying(false);
              const errorMsg = "Error verifying payment. Please contact support with your payment ID.";
              setError(errorMsg);
              if (onError) onError(errorMsg);
            });
        },
        prefill: {
          name: userProfile?.name || "",
          email: userProfile?.email || "",
          contact: userProfile?.phone || "",
        },
        theme: { color: "#4F46E5" },
        modal: {
          ondismiss: function () {
            console.log('[PAYMENT] Payment modal dismissed by user');
            setError(
              "Payment popup closed. If you didn't complete payment, please try again.",
            );
            if (onError)
              onError(
                "Payment popup closed. If you didn't complete payment, please try again.",
              );
          },
        },
      };
      const rzp = new (window as any).Razorpay(options);
      rzp.open();
    } catch (err: any) {
      console.error('[PAYMENT] Error:', err);
      const errorMsg = err?.message || "Something went wrong. Please try again.";
      setError(errorMsg);
      if (onError) onError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return {
    startPayment,
    loading,
    verifying,
    error,
    showThankYou,
    setShowThankYou,
  };
}
