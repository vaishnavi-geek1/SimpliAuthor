
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Building } from 'lucide-react';

export default function OrganizationSettingsPage() {
  return (
    <div className="container-fluid mx-auto p-4 md:p-8">
      <div className="text-center mb-12">
        <h1 className="text-3xl font-bold">
          Organization Settings
        </h1>
        <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">
          Configure global settings that apply to all organizations.
        </p>
      </div>

        <div className="text-center">
            <p className="text-muted-foreground">Global organization settings interface will be displayed here.</p>
        </div>
    </div>
  );
}
