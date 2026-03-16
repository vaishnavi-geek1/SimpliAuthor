"use client";

import { useState, useCallback, useMemo } from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useCreatePaymentSession } from "@/hooks/use-payment";
import { useDashboardSummary } from "@/hooks/use-dashboard";
import { X, CheckCircle2, AlertTriangle, Info } from "lucide-react";


export type TopUpAICreditsModalProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onTopUp: (amount: number, description: string) => void;
};

export function TopUpAICreditsModal({
  isOpen,
  onOpenChange,
  onTopUp,
}: TopUpAICreditsModalProps) {
  const [selectedPreset, setSelectedPreset] = useState<number | null>(null);
  const [customAmount, setCustomAmount] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [discount, setDiscount] = useState(0);
  const [isValidCoupon, setIsValidCoupon] = useState<boolean | null>(null);
  const { toast } = useToast();

  const { data: dashboardSummary, isLoading: isLoadingSummary } = useDashboardSummary();
  const currentBalance = dashboardSummary?.data?.subscription?.currentBalance ?? 0;
  const isNegativeBalance = currentBalance < 0;
  const outstandingAmountCents = isNegativeBalance ? Math.abs(currentBalance * 100) : 0;

  const presets = [500, 1000, 2500, 5000];

  const handleApplyCoupon = () => {
    if (couponCode.toLowerCase() === 'save10') {
      setDiscount(0.1); // 10% discount
      setIsValidCoupon(true);
      toast({ title: 'Coupon Applied!', description: 'You get a 10% discount.' });
    } else {
      setDiscount(0);
      setIsValidCoupon(false);
      toast({ variant: 'destructive', title: 'Invalid Coupon', description: 'The entered coupon code is not valid.' });
    }
  };

  const { totalCredits, baseAmountCents, payableAmount, savedAmount } = useMemo(() => {
    const creditsFromCustom = parseFloat(customAmount) * 100 || 0;
    const baseCredits = selectedPreset ?? creditsFromCustom;
    const baseCents = baseCredits; // 1 credit = 1 cent
    const discountCents = Math.round(baseCents * discount);
    
    return {
      totalCredits: baseCredits,
      baseAmountCents: baseCents,
      payableAmount: baseCents - discountCents + outstandingAmountCents,
      savedAmount: discountCents
    };
  }, [selectedPreset, customAmount, discount, outstandingAmountCents]);

  const { mutateAsync: createSession, isPending: isCreatingSession } = useCreatePaymentSession();

  const handleSubmit = async () => {
    const creditsFromCustom = parseFloat(customAmount) * 100;
    const amountToAdd = selectedPreset ?? creditsFromCustom;
    
    if (isNaN(amountToAdd) || amountToAdd < 500) {
      toast({ variant: 'destructive', title: 'Invalid Amount', description: 'Minimum top-up is $5.00 (500 credits).' });
      return;
    }

    try {
      const response = await createSession({
        amount: Math.round(payableAmount), // Cents to pay
        currency: "usd",
        productName: "Workspace Balance Top-up"
      });

      if (response.success && response.data?.url) {
        toast({ title: 'Redirecting...', description: 'Taking you to secure payment page.' });
        window.location.href = response.data.url;
      } else {
        throw new Error(response.message || 'Failed to create payment session');
      }
    } catch (err: any) {
      toast({
        variant: 'destructive',
        title: 'Payment Error',
        description: err.message || 'An unexpected error occurred while preparing payment.'
      });
    }
  };

  const handlePresetSelect = (amount: number) => {
    setSelectedPreset(amount);
    setCustomAmount('');
  }

  const handleCustomAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSelectedPreset(null);
    setCustomAmount(e.target.value);
  }

  const isBelowMinimum = (parseFloat(customAmount) || 0) > 0 && (parseFloat(customAmount) || 0) < 5;
  const isCtaDisabled = isCreatingSession || (!selectedPreset && (isBelowMinimum || !customAmount));

  const handleRemoveCoupon = () => {
    setCouponCode('');
    setDiscount(0);
    setIsValidCoupon(null);
  }

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-md overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Top Up AI Credits</SheetTitle>
          <SheetDescription>
            Add more credits to continue using AI features without interruption.
          </SheetDescription>
        </SheetHeader>
        <div className="py-6 space-y-6">
          {dashboardSummary && (
            <div className={`p-4 rounded-lg flex items-start gap-3 ${isNegativeBalance ? 'bg-orange-50' : 'bg-blue-50'}`}>
              <div className="mt-0.5">
                {isNegativeBalance ? (
                  <AlertTriangle className="h-5 w-5 text-orange-600" />
                ) : (
                  <Info className="h-5 w-5 text-blue-600" />
                )}
              </div>
              <div className="space-y-1">
                <p className={`text-sm font-semibold ${isNegativeBalance ? 'text-orange-900' : 'text-blue-900'}`}>
                  Current Balance: {isNegativeBalance ? '-' : ''}${Math.abs(currentBalance).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
                {isNegativeBalance && (
                  <p className="text-sm text-orange-700">
                    Your balance is negative. Please top up credits to continue using AI features.
                  </p>
                )}
              </div>
            </div>
          )}

          <div className="space-y-2">
            <Label>Select Amount (100 credits = $1)</Label>
            <div className="grid grid-cols-2 gap-2">
              {presets.map(p => (
                <Button key={p} variant={selectedPreset === p ? 'default' : 'outline'} onClick={() => handlePresetSelect(p)}>
                  {p.toLocaleString()} credits
                </Button>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="custom-amount">Or Enter Custom Amount ($)</Label>
            <Input id="custom-amount" type="number" placeholder="e.g., 10" value={customAmount} onChange={handleCustomAmountChange} />
            {isBelowMinimum && (
              <p className="text-xs text-destructive">Minimum top-up is $5.00 (500 credits).</p>
            )}
          </div>
          <Separator />
          <div className="space-y-2">
            <Label htmlFor="coupon-code">Voucher or Coupon Code</Label>
            <div className="relative flex gap-2">
              <div className="relative flex-1">
                <Input 
                  id="coupon-code" 
                  placeholder="Enter code" 
                  value={couponCode} 
                  onChange={(e) => setCouponCode(e.target.value)} 
                  disabled={isValidCoupon === true}
                  className={isValidCoupon === true ? "pr-8" : ""}
                />
                {isValidCoupon === true && (
                  <button 
                    onClick={handleRemoveCoupon}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
              <Button 
                variant={isValidCoupon === true ? "secondary" : "outline"} 
                onClick={handleApplyCoupon}
                disabled={isValidCoupon === true || !couponCode}
              >
                {isValidCoupon === true ? "Applied" : "Apply"}
              </Button>
            </div>
            {isValidCoupon === true && (
              <p className="text-xs text-green-600 flex items-center gap-1 font-medium">
                <CheckCircle2 className="h-3 w-3" />
                {discount * 100}% discount applied! You saved ${(savedAmount / 100).toFixed(2)}
              </p>
            )}
            {isValidCoupon === false && <p className="text-xs text-destructive">Invalid coupon code.</p>}
          </div>
          <Separator />
          <div className="space-y-2 text-sm">
            <h3 className="font-semibold text-base mb-2">Summary</h3>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Top-up Value:</span>
              <span>${(baseAmountCents / 100).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            </div>
            
            {savedAmount > 0 && (
              <div className="flex justify-between text-green-600">
                <span>Discount ({discount * 100}%):</span>
                <span>-${(savedAmount / 100).toFixed(2)}</span>
              </div>
            )}

            {isNegativeBalance && (
              <div className="flex justify-between text-destructive">
                <span>Outstanding Balance:</span>
                <span>${Math.abs(currentBalance).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
            )}

            <div className="flex justify-between font-semibold border-t pt-2 mt-1">
              <span>Total to Pay:</span>
              <span>${(payableAmount / 100).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            </div>

            <div className="flex justify-between font-bold text-base mt-2 pt-2 border-t text-primary">
              <span>Total Credits Added:</span>
              <span>{totalCredits.toLocaleString()} credits</span>
            </div>
          </div>
        </div>
        <SheetFooter>
          <Button className="w-full h-11 text-base" onClick={handleSubmit} disabled={isCtaDisabled}>
            {payableAmount > 0 ? `Proceed to Payment ($${(payableAmount / 100).toFixed(2)})` : "Confirm & Add Credits"}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
