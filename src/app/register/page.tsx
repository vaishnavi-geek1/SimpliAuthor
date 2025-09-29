'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import * as db from '@/lib/db';
import { Tenant, User, UserRole } from '@/types/course';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { Loader2 } from 'lucide-react';

export default function RegisterPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [, setRole] = useLocalStorage<UserRole | null>('userRole', null);
  const [, setUser] = useLocalStorage<User | null>('user', null);
  const [isLoading, setIsLoading] = useState(false);

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    organizationName: '',
    subdomain: '',
    website: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    const { firstName, lastName, email, password, organizationName, subdomain, website } = formData;

    if (!firstName || !lastName || !email || !password || !organizationName || !subdomain) {
      toast({
        variant: 'destructive',
        title: 'Missing Fields',
        description: 'Please fill out all required fields.',
      });
      setIsLoading(false);
      return;
    }

    try {
      // Create tenant
      const newTenantId = crypto.randomUUID();
      const newTenant: Tenant = {
        id: newTenantId,
        name: organizationName,
        status: 'active',
        billingPlan: 'free',
        subdomain: subdomain,
        website: website,
        primaryContact: { name: `${firstName} ${lastName}`, email: email },
        secondaryContact: { name: '', email: '' },
      };
      await db.addOrUpdate('tenants', newTenant);

      // Create user
      const newUserId = crypto.randomUUID();
      const newUser: User = {
        id: newUserId,
        tenantId: newTenantId,
        firstName,
        lastName,
        email,
        password, // In a real app, this should be hashed
        role: 'Admin',
        status: 'Active',
        subscriptionPlan: 'FREE for LIFE',
      };
      await db.addOrUpdate('users', newUser);
      
      // Log the user in
      setRole('Tenant Admin');
      setUser(newUser);

      toast({
        title: 'Registration Successful',
        description: `Welcome, ${firstName}! Your organization "${organizationName}" has been created.`,
      });

      router.push('/');

    } catch (error) {
      console.error('Registration failed:', error);
      let description = 'An unexpected error occurred. Please try again.';
      if (error instanceof DOMException && error.name === 'ConstraintError') {
          description = 'A user with this email address already exists.';
      }
      toast({
        variant: 'destructive',
        title: 'Registration Failed',
        description: description,
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <div className="mb-8 flex items-center gap-2">
         <Image src="/logo.svg" width={40} height={40} alt="CourseForge Logo" />
         <h1 className="text-4xl font-bold tracking-tight text-foreground">
            CourseForge
         </h1>
       </div>
      <Card className="w-full max-w-2xl">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Create Your Account</CardTitle>
          <CardDescription>
            Join CourseForge and start building amazing courses today.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <h3 className="text-lg font-semibold border-b pb-2">Your Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="firstName">First Name</Label>
                <Input id="firstName" name="firstName" value={formData.firstName} onChange={handleChange} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName">Last Name</Label>
                <Input id="lastName" name="lastName" value={formData.lastName} onChange={handleChange} required />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input id="email" name="email" type="email" value={formData.email} onChange={handleChange} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" name="password" type="password" value={formData.password} onChange={handleChange} required />
            </div>

            <h3 className="text-lg font-semibold border-b pb-2 pt-4">Organization Details</h3>
            <div className="space-y-2">
              <Label htmlFor="organizationName">Organization Name</Label>
              <Input id="organizationName" name="organizationName" value={formData.organizationName} onChange={handleChange} required />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="subdomain">Subdomain</Label>
                <Input id="subdomain" name="subdomain" value={formData.subdomain} onChange={handleChange} required />
                {formData.subdomain && <p className="text-xs text-muted-foreground">{formData.subdomain}.courseforge.com</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="website">Website (Optional)</Label>
                <Input id="website" name="website" value={formData.website} onChange={handleChange} />
              </div>
            </div>
            <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isLoading ? 'Creating Account...' : 'Create Account'}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="justify-center">
            <p className="text-sm text-muted-foreground">
                Already have an account?{' '}
                <Link href="/login" className="font-semibold text-primary hover:underline">
                    Log in
                </Link>
            </p>
        </CardFooter>
      </Card>
    </div>
  );
}
