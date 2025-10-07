import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, Building, Settings } from 'lucide-react';

export default function TenantAdminDashboard() {
  return (
    <div className="container mx-auto p-4 md:p-8">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
          Organization Dashboard
        </h1>
        <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">
          Manage your organization's users, settings, and branding.
        </p>
      </div>

      <div className="grid gap-8 md:grid-cols-3">
        <Card>
          <CardHeader className="flex-row items-center gap-4">
            <div className="rounded-full bg-primary/10 p-3">
              <Users className="h-6 w-6 text-primary" />
            </div>
            <CardTitle>User Management</CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription>
              Invite, remove, and manage roles for users within your organization.
            </CardDescription>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex-row items-center gap-4">
            <div className="rounded-full bg-accent/10 p-3">
              <Building className="h-6 w-6 text-accent" />
            </div>
            <CardTitle>Organization Settings</CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription>
              Configure SSO, manage billing, and view usage analytics for your organization.
            </CardDescription>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex-row items-center gap-4">
            <div className="rounded-full bg-secondary-foreground/10 p-3">
              <Settings className="h-6 w-6 text-secondary-foreground" />
            </div>
            <CardTitle>Branding</CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription>
             Customize the look and feel of the application to match your organization's brand.
            </CardDescription>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
