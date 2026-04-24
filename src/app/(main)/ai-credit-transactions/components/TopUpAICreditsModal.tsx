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
import { useCreatePaymentSession } from "@/features/billing/api/use-payment";
import { useDashboardSummary } from "@/features/dashboard/api/use-dashboard";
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
  const { toast } = useToast();

  const { data: dashboardSummary } = useDashboardSummary();
  const currentBalance = dashboardSummary?.data?.subscription?.currentBalance ?? 0;
  const isNegativeBalance = currentBalance < 0;

  const presets = [10, 20, 50, 100];



  const { baseAmountCents, payableAmount } = useMemo(() => {
    const amountVal = (selectedPreset ?? parseFloat(customAmount)) || 0;
    const baseCents = Math.round(amountVal * 100);

    return {
      baseAmountCents: baseCents,
      payableAmount: baseCents,
    };
  }, [selectedPreset, customAmount]);

  const { mutateAsync: createSession, isPending: isCreatingSession } = useCreatePaymentSession();

  const handleSubmit = async () => {
    const amountVal = selectedPreset ?? parseFloat(customAmount);
    const amountInCents = Math.round(amountVal * 100);

    if (isNaN(amountVal) || amountVal < 10) {
      toast({ variant: 'destructive', title: 'Invalid Amount', description: 'Minimum top-up is $10.00.' });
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
    const value = e.target.value;

    // Allow only digits and at most one decimal point
    if (value !== "" && !/^\d*\.?\d*$/.test(value)) return;

    setSelectedPreset(null);
    setCustomAmount(value);
  };

  const isBelowMinimum = customAmount !== '' && (parseFloat(customAmount) || 0) < 10;
  const isCtaDisabled = isCreatingSession || (!selectedPreset && (isBelowMinimum || customAmount === ''));



  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-md overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Top Up Balance</SheetTitle>
          <SheetDescription>
            Add more funds to your account to continue using AI features without interruption.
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
                    Your balance is negative. Please top up your balance to continue using AI features.
                  </p>
                )}
              </div>
            </div>
          )}

          <div className="space-y-2">
            <Label>Select Amount ($)</Label>
            <div className="grid grid-cols-2 gap-2">
              {presets.map(p => (
                <Button key={p} variant={selectedPreset === p ? 'default' : 'outline'} onClick={() => handlePresetSelect(p)}>
                  ${p.toLocaleString()}
                </Button>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="custom-amount">Or Enter Custom Amount ($)</Label>
            <Input
              id="custom-amount"
              type="text"
              inputMode="decimal"
              pattern="[0-9]*\.?[0-9]*"
              min="0"
              maxLength={6}
              placeholder="e.g. 10"
              value={customAmount}
              onChange={handleCustomAmountChange}
            />
            {isBelowMinimum && (
              <p className="text-xs text-destructive">Minimum top-up is $10.00.</p>
            )}
          </div>

          <Separator />
          <div className="space-y-2 text-sm">
            <h3 className="font-semibold text-base mb-2">Summary</h3>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Top-up Value:</span>
              <span>${(baseAmountCents / 100).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            </div>



            <div className="flex justify-between font-semibold border-t pt-2 mt-1">
              <span>Total to Pay:</span>
              <span>${(payableAmount / 100).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            </div>

            <Separator className="my-2" />

            <div className="flex justify-between">
              <span className="text-muted-foreground">Current Balance:</span>
              <span className={isNegativeBalance ? 'text-destructive' : ''}>
                {isNegativeBalance ? '-' : ''}${Math.abs(currentBalance).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>

            <div className="flex justify-between font-bold text-base mt-2 pt-2 border-t text-primary">
              <span>Resulting Balance:</span>
              <span>
                ${(currentBalance + (payableAmount / 100)).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>
          </div>
        </div>
        <SheetFooter>
          <Button className="w-full h-11 text-base" onClick={handleSubmit} disabled={isCtaDisabled}>
            {payableAmount > 0 ? `Proceed to Payment ($${(payableAmount / 100).toFixed(2)})` : "Confirm & Add Balance"}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
