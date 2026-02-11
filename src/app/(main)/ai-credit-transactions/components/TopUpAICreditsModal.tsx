"use client";

import { useState, useCallback } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const PREDEFINED_AMOUNTS = [5, 10, 20, 50] as const;
const MIN_AMOUNT = 5;

export type TopUpAICreditsModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onProceedToPayment?: (amount: number, voucherCode?: string) => void | Promise<void>;
};

export function TopUpAICreditsModal({
  open,
  onOpenChange,
  onProceedToPayment,
}: TopUpAICreditsModalProps) {
  const [selectedAmount, setSelectedAmount] = useState<number | null>(null);
  const [customAmount, setCustomAmount] = useState("");
  const [voucherCode, setVoucherCode] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const parsedCustom = customAmount ? parseFloat(customAmount) || 0 : 0;
  const effectiveAmount = selectedAmount ?? parsedCustom;
  const isValid = effectiveAmount >= MIN_AMOUNT;
  const showMinAmountHint = customAmount !== "" && parsedCustom > 0 && parsedCustom < MIN_AMOUNT;

  const handlePredefinedSelect = useCallback((amount: number) => {
    setSelectedAmount(amount);
    setCustomAmount("");
    setValidationError(null);
  }, []);

  const handleCustomAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setCustomAmount(value);
    setSelectedAmount(null);
    setValidationError(null);
  };

  const handleProceed = useCallback(async () => {
    if (effectiveAmount < MIN_AMOUNT) {
      setValidationError(`Minimum top-up amount is $${MIN_AMOUNT}.`);
      return;
    }

    setValidationError(null);
    setIsProcessing(true);

    try {
      await onProceedToPayment?.(effectiveAmount, voucherCode || undefined);
      onOpenChange(false);
      setSelectedAmount(null);
      setCustomAmount("");
      setVoucherCode("");
    } catch (err) {
      setValidationError("Payment could not be initiated. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  }, [effectiveAmount, voucherCode, onProceedToPayment, onOpenChange]);

  const handleClose = useCallback(() => {
    onOpenChange(false);
    setSelectedAmount(null);
    setCustomAmount("");
    setVoucherCode("");
    setValidationError(null);
  }, [onOpenChange]);

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Top Up AI Credits</DialogTitle>
          <DialogDescription>
            Add more credits to continue using AI features without interruption.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5">
          {/* Select Amount */}
          <div>
            <p className="mb-2 text-sm font-medium text-foreground">Select Amount</p>
            <div className="grid grid-cols-2 gap-2">
              {PREDEFINED_AMOUNTS.map((amount) => (
                <Button
                  key={amount}
                  type="button"
                  variant={selectedAmount === amount ? "default" : "outline"}
                  className="h-11"
                  onClick={() => handlePredefinedSelect(amount)}
                  disabled={!!customAmount}
                >
                  ${amount}
                </Button>
              ))}
            </div>
          </div>

          {/* Or Enter Custom Amount */}
          <div className="pb-4 border-b border-border">
            <p className="mb-2 text-sm font-medium text-foreground">
              Or Enter Custom Amount
            </p>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                $
              </span>
              <Input
                type="number"
                min={MIN_AMOUNT}
                step="0.01"
                placeholder="Enter amount"
                value={customAmount}
                onChange={handleCustomAmountChange}
                className="pl-7"
                disabled={!!selectedAmount}
              />
            </div>
          </div>

          {/* Voucher or Coupon Code */}
          <div className="pb-4 border-b border-border">
            <p className="mb-2 text-sm font-medium text-foreground">
              Voucher or Coupon Code
            </p>
            <div className="flex gap-2">
              <Input
                placeholder="Enter code"
                value={voucherCode}
                onChange={(e) => setVoucherCode(e.target.value)}
                className="flex-1"
              />
              <Button type="button" variant="outline" size="sm">
                Apply
              </Button>
            </div>
          </div>

          {/* Validation Error / Hint */}
          {(validationError || showMinAmountHint) && (
            <p className="text-sm text-destructive">
              {validationError ?? `Minimum top-up amount is $${MIN_AMOUNT}.`}
            </p>
          )}

          {/* Summary */}
          {isValid && (
            <div className="space-y-3">
              <p className="text-sm font-medium text-foreground">Summary</p>
              <div className="space-y-3">
                <div className="flex justify-between text-sm pb-3 border-b border-border">
                  <span className="text-muted-foreground">Top-up Amount</span>
                  <span className="font-medium">${effectiveAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="font-bold text-muted-foreground">Credits to be Added</span>
                  <span className="text-lg font-bold">${effectiveAmount.toFixed(2)}</span>
                </div>
              </div>
            </div>
          )}

          {/* Proceed to Payment */}
          <Button
            className="w-full"
            onClick={handleProceed}
            disabled={!isValid || isProcessing}
          >
            {isProcessing ? "Processing…" : `Proceed to Payment ($${effectiveAmount >= MIN_AMOUNT ? effectiveAmount.toFixed(2) : "—"})`}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
