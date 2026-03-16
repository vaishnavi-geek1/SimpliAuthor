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
  const [isProcessing, setIsProcessing] = useState(false);
  const { toast } = useToast();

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

  const finalAmount = useMemo(() => {
    const amount = selectedPreset ?? (parseFloat(customAmount) || 0);
    return amount * (1 - discount);
  }, [selectedPreset, customAmount, discount]);

  const handleSubmit = () => {
    const amountToAdd = selectedPreset ?? parseFloat(customAmount);
    if (isNaN(amountToAdd) || amountToAdd < 500) {
      toast({ variant: 'destructive', title: 'Invalid Amount', description: 'Minimum top-up is 500 credits.' });
      return;
    }

    setIsProcessing(true);
    setTimeout(() => { // Simulate network request
      onTopUp(finalAmount, `Top-Up of ${amountToAdd} credits`);
      setIsProcessing(false);
      onOpenChange(false);
    }, 1000);
  };

  const handlePresetSelect = (amount: number) => {
    setSelectedPreset(amount);
    setCustomAmount('');
  }

  const handleCustomAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSelectedPreset(null);
    setCustomAmount(e.target.value);
  }

  const isBelowMinimum = (parseFloat(customAmount) || 0) > 0 && (parseFloat(customAmount) || 0) < 500;
  const isCtaDisabled = isProcessing || (!selectedPreset && isBelowMinimum);

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Top Up AI Credits</SheetTitle>
          <SheetDescription>
            Add more credits to continue using AI features without interruption.
          </SheetDescription>
        </SheetHeader>
        <div className="py-6 space-y-6">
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
            <Label htmlFor="custom-amount">Or Enter Custom Amount</Label>
            <Input id="custom-amount" type="number" placeholder="e.g., 750" value={customAmount} onChange={handleCustomAmountChange} />
            {isBelowMinimum && (
              <p className="text-xs text-destructive">Minimum top-up is 500 credits.</p>
            )}
          </div>
          <Separator />
          <div className="space-y-2">
            <Label htmlFor="coupon-code">Voucher or Coupon Code</Label>
            <div className="flex gap-2">
              <Input id="coupon-code" placeholder="Enter code" value={couponCode} onChange={(e) => setCouponCode(e.target.value)} />
              <Button variant="outline" onClick={handleApplyCoupon}>Apply</Button>
            </div>
            {isValidCoupon === false && <p className="text-xs text-destructive">Invalid coupon code.</p>}
          </div>
          <Separator />
          <div className="space-y-2 text-sm">
            <h3 className="font-semibold">Summary</h3>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Top-up Amount:</span>
              <span>{(selectedPreset || parseFloat(customAmount) || 0).toLocaleString()} credits</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-green-600">
                <span >Discount ({discount * 100}%):</span>
                <span>- {((selectedPreset || parseFloat(customAmount) || 0) * discount).toLocaleString()} credits</span>
              </div>
            )}
            <div className="flex justify-between font-bold text-base mt-2 pt-2 border-t">
              <span>Credits to be Added:</span>
              <span>{finalAmount.toLocaleString()} credits</span>
            </div>
          </div>
        </div>
        <SheetFooter>
          <Button className="w-full" onClick={handleSubmit} disabled={isCtaDisabled}>
            {finalAmount > 0 ? `Proceed to Payment ($${(finalAmount / 100).toFixed(2)})` : "Confirm & Add Credits"}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
