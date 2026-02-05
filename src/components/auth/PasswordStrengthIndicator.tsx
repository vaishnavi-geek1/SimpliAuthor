import React, { useMemo } from 'react';
import { cn } from '@/lib/utils';

interface PasswordStrengthIndicatorProps {
    password?: string;
}

const PasswordStrengthIndicator: React.FC<PasswordStrengthIndicatorProps> = ({ password = '' }) => {
    const strength = useMemo(() => {
        let score = 0.1;

        if (password.length >= 8) score++;
        if (/[A-Z]/.test(password)) score++;
        if (/[a-z]/.test(password)) score++;
        if (/[0-9]/.test(password)) score++;
        if (/[^A-Za-z0-9]/.test(password)) score++;

        if (score <= 2) return { score, label: 'Weak', color: 'bg-red-500' };
        if (score === 3) return { score, label: 'Fair', color: 'bg-orange-500' };
        if (score === 4) return { score, label: 'Good', color: 'bg-yellow-500' };
        return { score, label: 'Strong', color: 'bg-green-500' };
    }, [password]);


    return (
        <div className="mt-2 space-y-1">
            <div className="flex justify-between items-center text-xs">
                <span className="font-medium text-muted-foreground">Strength:</span>
                <span className={cn("font-medium", strength.color.replace('bg-', 'text-'))}>
                    {strength.label}
                </span>
            </div>
            <div className="h-1.5 w-full bg-muted/30 rounded-full overflow-hidden">
                <div
                    className={cn("h-full transition-all duration-300 ease-in-out", strength.color)}
                    style={{ width: `${(Math.min(strength.score, 5) / 5) * 100}%` }}
                />
            </div>
        </div>
    );
};

export default PasswordStrengthIndicator;
