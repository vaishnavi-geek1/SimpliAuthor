"use client";

import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, Building, Settings, Palette } from 'lucide-react';
import SessionCleanup from '@/components/SessionCleanup';

type DashboardCard = {
  href: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  comingSoon?: boolean;
};

export default function TenantAdminDashboard() {
  const cards: DashboardCard[] = [
    {
      href: '/user-management',
      title: 'User Management',
      description: 'Invite, remove, and manage roles for users within your organization.',
      icon: (
        <div className="rounded-full bg-primary/10 p-3">
          <Users className="h-6 w-6 text-primary" />
        </div>
      ),
    },
    {
      href: '/organization-settings',
      title: 'Organization Settings',
      description: 'Configure SSO, manage billing, and view usage analytics for your organization.',
      icon: (
        <div className="rounded-full bg-primary/10 p-3">
          <Building className="h-6 w-6 text-primary" />
        </div>
      ),
      comingSoon: true,
    },
    {
      href: '/branding',
      title: 'Branding',
      description: "Customize the look and feel of the application to match your organization's brand.",
      icon: (
        <div className="rounded-full bg-primary/10 p-3">
          <Palette className="h-6 w-6 text-primary" />
        </div>
      ),
      comingSoon: true,
    },
  ];
  return (
    <div className="container-fluid mx-auto p-4 md:p-8">
      <SessionCleanup />
      <div className="text-center mb-12">
        <h1 className="text-3xl font-bold">
          Organization Dashboard
        </h1>
        <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">
          Manage your organization's users, settings, and branding.
        </p>
      </div>

      <div className="grid gap-8 md:grid-cols-3">
        {cards.map(({ href, title, description, icon, comingSoon }) => {
          const disabledClasses = comingSoon ? 'opacity-50 pointer-events-none cursor-not-allowed' : '';
          const card = (
            <Card className={`transform transition-transform duration-300 hover:scale-105 hover:shadow-xl ${disabledClasses}`}>
              <CardHeader className="flex-row items-center gap-4">
                {icon}
                <CardTitle>
                  <div className="flex flex-col">
                    <span>{title}</span>
                    {comingSoon ? (
                      <span className="text-[12px] italic text-muted-foreground mt-1">Coming soon</span>
                    ) : null}
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>{description}</CardDescription>
              </CardContent>
            </Card>
          );

          return (
            <div key={title} className="group">
              {comingSoon ? (
                card
              ) : (
                <Link href={href} className="block focus:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg">
                  {card}
                </Link>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
