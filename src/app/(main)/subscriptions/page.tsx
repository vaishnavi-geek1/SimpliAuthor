'use client';

import { useState } from 'react';
import { Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter } from '@/components/ui/sheet';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { User } from '@/types/course';
<<<<<<< Updated upstream
import * as db from '@/lib/db';
=======
import { apiPost } from '@/lib/api-client';
import { useToast } from '@/hooks/use-toast';
import { useRequestSubscriptionChange } from '@/hooks/use-subscriptions';
>>>>>>> Stashed changes

const plansData = [
    {
        name: 'FREE for 1 Year',
        price: { monthly: '$0', yearly: '$0' },
        period: { monthly: '/month', yearly: '/year' },
        description: 'For individuals starting out.',
        features: [
            'Unlimited Scorm conversion from pdf, ppt, video and docx',
            'No Credit card required',
        ],
        // 1. Updated buttonText for initial selection
        buttonText: 'Choose Plan', 
    },
    {
        name: 'FREE TRIAL',
        price: { monthly: '$0', yearly: '$0' },
        period: { monthly: '/14 days', yearly: 'for 14 days' },
        description: 'Try out our Silver plan for free.',
        features: [
            'Unlimited Scorm conversion from pdf, ppt, video and docx',
            'Full access for 14 days',
            'Upto 5 Course creation',
            'Ability to add 1 Author',
            'No Credit card required',
        ],
        buttonText: 'Start Free Trial',
          isFeatured: true,
    },
    {
        name: 'Bronze',
        price: { monthly: 29, yearly: 29 * 12 * 0.75 },
        period: { monthly: '/month', yearly: '/year' },
        description: 'For small teams and growing creators.',
        features: [
            '10 Courses',
            'Unlimited Lessons',
            'Advanced Quiz Types',
            'Email Support',
        ],
        buttonText: 'Choose Bronze',
    },
    {
        name: 'Silver',
        price: { monthly: 59, yearly: 59 * 12 * 0.75 },
        period: { monthly: '/month', yearly: '/year' },
        description: 'For established businesses.',
        features: [
            'Unlimited Courses',
            'AI Content Generation',
            'SCORM & xAPI Exports',
            'Priority Email Support',
        ],
        buttonText: 'Choose Silver',
        isFeatured: false,
    },
    {
        name: 'Gold',
        price: { monthly: 99, yearly: 99 * 12 * 0.75 },
        period: { monthly: '/month', yearly: '/year' },
        description: 'For large-scale operations.',
        features: [
            'Everything in Silver',
            'Custom Branding',
            'User Roles & Permissions',
            'API Access',
        ],
        buttonText: 'Choose Gold',
    },
    {
        name: 'Diamond',
        price: { monthly: 199, yearly: 199 * 12 * 0.75 },
        period: { monthly: '/month', yearly: '/year' },
        description: 'For power users and enterprises.',
        features: [
            'Everything in Diamond',
            'Dedicated Account Manager',
            'Advanced Analytics',
            'SSO Integration',
        ],
        buttonText: 'Choose Diamond',
    },
    {
        name: 'Platinum',
        price: { monthly: 399, yearly: 399 * 12 * 0.75 },
        period: { monthly: '/month', yearly: '/year' },
        description: 'Ultimate features for industry leaders.',
        features: [
            'Everything in Diamond',
            'White-labeling Options',
            'Onboarding & Training',
            '24/7 Premium Support',
        ],
        buttonText: 'Choose Platinum',
    },
    {
        name: 'Custom',
        price: { monthly: "Let's Talk", yearly: "Let's Talk" },
        period: { monthly: '', yearly: '' },
        description: 'Tailored solutions for your unique needs.',
        features: [
            'Volume Discounts',
            'Custom Integrations',
            'Bespoke Feature Development',
            'Service Level Agreements (SLAs)',
        ],
        buttonText: 'Contact Sales',
    },
];

type Plan = (typeof plansData)[0];

export default function SubscriptionsPage() {
    const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
    const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
    const [user, setUser] = useLocalStorage<User | null>('user', null);
    const enabledPlans = new Set(['FREE for LIFE', 'FREE TRIAL']);
    const [confirmationOpen, setConfirmationOpen] = useState(false);
<<<<<<< Updated upstream
=======
    const [isSubmitting, setIsSubmitting] = useState(false);
    const requestChange = useRequestSubscriptionChange();

    const role = (user?.role || '').toUpperCase();
    const subscriptionPlan = (user?.subscriptionPlan || '').toUpperCase();
    const isAuthorOrTenant = role === 'AUTHOR' || role === 'TENANT';
    const isSuperAdmin = role === 'SUPER_ADMIN' || role === 'SUPERADMIN' || role === 'SUPER-ADMIN';
    const isFreemium = subscriptionPlan === 'FREEMIUM' || subscriptionPlan === 'FREE FOR LIFE' || subscriptionPlan === 'FREE';
    const isTrial = subscriptionPlan === 'TRIAL';

    const cardDisabledByRoleAndPlan = useMemo(() => {
        return (planName: string) => {
            if (isSuperAdmin) return true;
            if (!isAuthorOrTenant) return true;
            // If already on TRIAL, all cards disabled
            if (isTrial) return true;
            // On FREEMIUM, only FREE TRIAL card is enabled
            return planName !== 'FREE TRIAL';
        };
    }, [isSuperAdmin, isAuthorOrTenant, isTrial]);
>>>>>>> Stashed changes

    const handleChoosePlan = (plan: Plan) => {
        if (!enabledPlans.has(plan.name)) return;

        // 2. Logic to block switching from FREE TRIAL to FREE for LIFE
        if (user?.subscriptionPlan === 'FREE TRIAL' && plan.name === 'FREE for LIFE') {
            return;
        }

        if (plan.name === user?.subscriptionPlan) return;
        setSelectedPlan(plan);
    };
    
    const handleRequestAccess = async () => {
        if (!selectedPlan || !user) return;
<<<<<<< Updated upstream
        
        // Update user object in local storage and DB
        const updatedUser = { ...user, subscriptionPlan: selectedPlan.name };
        await db.addOrUpdate('users', updatedUser);
        setUser(updatedUser);

        setSelectedPlan(null);
        setConfirmationOpen(true);
=======
        if (!user.tenantId) {
            toast({ variant: 'destructive', title: 'Missing Workspace', description: 'No workspace found for your account.' });
            return;
        }
        setIsSubmitting(true);
        try {
            const response = await requestChange.mutateAsync();
            toast({ title: 'Subscription Change Requested', description: response?.message || 'Subscription change requested.' });
        } catch (e: any) {
            toast({ variant: 'destructive', title: 'Activation failed', description: e?.message || 'Unable to start free trial.' });
        } finally {
            setIsSubmitting(false);
        }
>>>>>>> Stashed changes
    };

    const getPrice = (price: Plan['price']) => {
        const value = price[billingCycle];
        if(typeof value === 'number') {
            return `$${billingCycle === 'yearly' ? Math.floor(value) : value}`;
        }
        return value;
    }

    return (
        <div className="container mx-auto p-4 md:p-8">
            <div className="text-center mb-12">
                <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
                    Find the Perfect Plan
                </h1>
                <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">
                    Choose the plan that's right for you. All plans are flexible and can be customized.
                </p>
            </div>

               <div className="flex items-center justify-center gap-4 mb-8">
                <Label htmlFor="billing-cycle" className={cn(billingCycle === 'monthly' && 'text-primary font-semibold')}>Monthly</Label>
                <Switch
                    id="billing-cycle"
                    checked={billingCycle === 'yearly'}
                    onCheckedChange={(checked) => setBillingCycle(checked ? 'yearly' : 'monthly')}
                />
                <Label htmlFor="billing-cycle" className={cn('flex items-center', billingCycle === 'yearly' && 'text-primary font-semibold')}>
                    Yearly
                    <span className="ml-2 text-xs font-medium text-green-600 bg-green-100 rounded-full px-2 py-0.5">Save 25%</span>
                </Label>
            </div>

            <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
                {plansData.map((plan) => {
                    const isCurrent = plan.name === user?.subscriptionPlan;
                    const isEnabled = enabledPlans.has(plan.name);
                    
                    // Logic to block switching from FREE TRIAL to FREE for LIFE
                    const isFreeForLifeBlocked = user?.subscriptionPlan === 'FREE TRIAL' && plan.name === 'FREE for LIFE';
                    
                    const isDisabled = isCurrent || !isEnabled || isFreeForLifeBlocked;

                    return (
                        <Card 
                            key={plan.name} 
                            // Add visual cue for the blocked card
                            className={cn('flex flex-col', plan.isFeatured && !isCurrent && 'border-primary ring-2 ring-primary', isCurrent && 'bg-muted', !isEnabled && 'opacity-60', isFreeForLifeBlocked && 'opacity-40 cursor-not-allowed')}
                        >
                            <CardHeader className="flex-grow">
                            <CardTitle>{plan.name}</CardTitle>
                            <CardDescription className="h-10">{plan.description}</CardDescription>
                            <div className="flex items-baseline">
                                <span className="text-4xl font-bold tracking-tight">{getPrice(plan.price)}</span>
                                {plan.period[billingCycle] && <span className="ml-1 text-xl font-semibold text-muted-foreground">{plan.period[billingCycle]}</span>}
                            </div>
                            </CardHeader>
                            <CardContent className="flex-grow">
                            <ul className="space-y-4">
                                {plan.features.map((feature) => (
                                <li key={feature} className="flex items-center gap-2">
                                    <Check className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
                                    <span className="text-muted-foreground">{feature}</span>
                                </li>
                                ))}
                            </ul>
                            </CardContent>
                            <CardFooter>
                            <Button 
                                className="w-full" 
                                variant={isCurrent ? 'outline' : (plan.isFeatured ? 'default' : 'secondary')}
                                disabled={isDisabled} 
                                onClick={() => handleChoosePlan(plan)}
                            >
                                {/* 3. Display 'Unavailable' if blocked, otherwise use default logic */}
                                {isCurrent 
                                    ? 'Current Plan' 
                                    : (isFreeForLifeBlocked 
                                        ? 'Unavailable' 
                                        : (!isEnabled 
                                            ? 'Unavailable' 
                                            : plan.buttonText))}
                            </Button>
                            </CardFooter>
                        </Card>
                    );
                })}
            </div>
            
            <Sheet open={!!selectedPlan} onOpenChange={(open) => !open && setSelectedPlan(null)}>
                <SheetContent side="right" className="sm:max-w-md">
                    <SheetHeader>
                        <SheetTitle>Request Subscription</SheetTitle>
                        <SheetDescription>
                            Confirm your selection to switch your subscription plan.
                        </SheetDescription>
                    </SheetHeader>
                    {selectedPlan && (
                        <div className="py-8">
                            <Card>
                                <CardHeader>
                                    <CardTitle>{selectedPlan.name}</CardTitle>
                                     <div className="flex items-baseline">
                                         <span className="text-3xl font-bold tracking-tight">{getPrice(selectedPlan.price)}</span>
                                         {selectedPlan.period[billingCycle] && <span className="ml-1 text-lg font-semibold text-muted-foreground">{selectedPlan.period[billingCycle]}</span>}
                                     </div>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-sm text-muted-foreground">{selectedPlan.description}</p>
                                    <ul className="mt-4 space-y-2">
                                        {selectedPlan.features.map((feature) => (
                                        <li key={feature} className="flex items-start gap-2 text-sm">
                                            <Check className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
                                            <span>{feature}</span>
                                        </li>
                                        ))}
                                    </ul>
                                </CardContent>
                            </Card>
                        </div>
                    )}
                    <SheetFooter>
                        <Button variant="outline" onClick={() => setSelectedPlan(null)}>Cancel</Button>
                        <Button onClick={handleRequestAccess}>Confirm and Switch</Button>
                    </SheetFooter>
                </SheetContent>
            </Sheet>

            <Dialog open={confirmationOpen} onOpenChange={setConfirmationOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Request Received</DialogTitle>
                        <DialogDescription>
                            We have received your request to upgrade your subscription,
                            Our team will review your request shortly. You’ll receive an email once it’s processed.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button onClick={() => setConfirmationOpen(false)}>OK</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

        </div>
    );
}