"use client";

import { useEffect } from 'react';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Tenant, User, Course } from '@/types/course';
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAdminClient, useCreateAdminClient, useUpdateAdminClient } from '@/hooks/use-clients';
import { Textarea } from '@/components/ui/textarea';

type ClientWithDetails = Tenant & { users: User[]; courses: Course[] };

const phoneRegex = /^(\+?\d{1,3}[-.\s]?)?(\(?\d{1,4}\)?[-.\s]?){1,4}\d{1,9}$/;

const phoneSchema = z
    .string()
    .min(1, { message: "Phone number cannot be empty if provided." })
    .max(25, { message: "Phone number is too long." })
    .regex(phoneRegex, {
        message:
            'Invalid phone number format. Please include country code (e.g., +1 555-123-4567) or a local number.',
    })
    .or(z.literal(''));

const clientSchema = z.object({
    name: z.string().trim().min(1, 'Organization name is required'),
    status: z.enum(['Active', 'Pending'], { required_error: 'Status is required' }),
    billingPlan: z.enum(['Free', 'Trial'], { required_error: 'Billing plan is required' }),
    address: z.string().trim().max(500, 'Max 500 characters').optional().or(z.literal('').transform(() => undefined)),
    zipCode: z.string().trim().min(1, 'Zip code is required').max(6, 'Max 6 characters')
      .regex(/^[0-9-]{4,10}$/i, 'Invalid zip code'),
    website: z
    .string()
    .trim()
    .min(1, { message: "Website is required" }) // first check if empty
    .refine(
      (val) => {
        try {
          new URL(val);
          return true;
        } catch {
          return false;
        }
      },
      { message: "Website must be a valid URL" }
    ),
    primaryContact: z.object({
        name: z.string().trim().min(1, 'Primary contact name is required'),
        email: z.string().trim().email('Primary contact email is invalid'),
        phone: phoneSchema.optional(),
    }),
    secondaryContact: z.object({
        name: z.string().trim().optional(),
        email: z.string().trim().optional(),
        phone: phoneSchema.optional(),
    }),
});

export type ClientSheetMode = 'add' | 'edit';

type Props = {
    open: boolean;
    mode: ClientSheetMode;
    client?: ClientWithDetails;
    onOpenChange: (open: boolean) => void;
};

export function ClientFormSheet({ open, mode, client, onOpenChange }: Props) {
    const { toast } = useToast();
    const createClient = useCreateAdminClient();
    const updateClient = useUpdateAdminClient();

    const {
        data: clientDetailResp,
        isLoading: isLoadingClientDetail,
        isError: isClientDetailError,
        error: clientDetailError,
        refetch: refetchClientDetail,
    } = useAdminClient(mode === 'edit' ? client?.id : undefined, open && mode === 'edit');

    const clientForm = useForm<z.infer<typeof clientSchema>>({
        resolver: zodResolver(clientSchema),
        defaultValues: {
            name: '',
            status: 'Active' as any,
            billingPlan: 'Free' as any,
            address: '',
            zipCode: '',
            website: '',
            primaryContact: { name: '', email: '', phone: '' },
            secondaryContact: { name: '', email: '', phone: '' },
        },
        mode: 'onSubmit',
        reValidateMode: 'onChange',
    });

    useEffect(() => {
        if (open && mode === 'edit') {
            refetchClientDetail();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open, mode, client?.id]);

    useEffect(() => {
        const d = (clientDetailResp?.data as any) ?? undefined;
        if (open && mode === 'edit' && d) {
            clientForm.reset({
                name: d.name || d.clientName || '',
                status: (d.status || 'Active'),
                billingPlan: (d.billingPlan || d.plan || 'Free'),
                address: d.address || '',
                zipCode: d.zipCode || '',
                website: d.website || '',
                primaryContact: {
                    name: d.primaryContact?.name || '',
                    email: d.primaryContact?.email || '',
                    phone: d.primaryContact?.phone || '',
                },
                secondaryContact: {
                    name: d.secondaryContact?.name || '',
                    email: d.secondaryContact?.email || '',
                    phone: d.secondaryContact?.phone || '',
                },
            });
        } else if (open && mode === 'add') {
            clientForm.reset({
                name: '',
                status: 'Active' as any,
                billingPlan: 'Free' as any,
                address: '',
                zipCode: '',
                website: '',
                primaryContact: { name: '', email: '', phone: '' },
                secondaryContact: { name: '', email: '', phone: '' },
            });
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [clientDetailResp, open, mode]);

    const onSubmit = clientForm.handleSubmit(async (values) => {
        const tenantData: Omit<Tenant, 'id'> = {
            name: values.name,
            status: values.status as any,
            billingPlan: values.billingPlan as any,
            address: values.address || '',
            zipCode: values.zipCode || '',
            website: values.website || '',
            primaryContact: {
                name: values.primaryContact.name,
                email: values.primaryContact.email,
                phone: values.primaryContact.phone || '',
            },
            secondaryContact: {
                name: values.secondaryContact.name || '',
                email: values.secondaryContact.email || '',
                phone: values.secondaryContact.phone || '',
            },
        };
        try {
            if (mode === 'add') {
                await createClient.mutateAsync({
                    name: tenantData.name,
                    status: tenantData.status,
                    billingPlan: tenantData.billingPlan,
                    address: tenantData.address,
                    zipCode: tenantData.zipCode,
                    website: tenantData.website,
                    primaryContact: tenantData.primaryContact,
                    secondaryContact: tenantData.secondaryContact,
                });
                toast({ title: 'Client created', description: `${tenantData.name} has been added.` });
            } else if (mode === 'edit' && client?.id) {
                await updateClient.mutateAsync({
                    clientId: client.id,
                    body: {
                        name: tenantData.name,
                        status: tenantData.status,
                        billingPlan: tenantData.billingPlan,
                        address: tenantData.address,
                        zipCode: tenantData.zipCode,
                        website: tenantData.website,
                        primaryContact: tenantData.primaryContact,
                        secondaryContact: tenantData.secondaryContact,
                    },
                });
                toast({ title: 'Client updated', description: `${tenantData.name} has been saved.` });
            }
            onOpenChange(false);
        } catch (err: any) {
            toast({ variant: 'destructive', title: 'Save failed', description: err?.message || 'Unable to save client' });
        }
    });


    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent className="sm:max-w-lg overflow-y-auto">
                <SheetHeader>
                    <SheetTitle>{mode === 'add' ? 'Create New Client' : 'Edit Client'}</SheetTitle>
                    <SheetDescription>
                        {mode === 'add' ? 'Fill out the details for the new organization.' : `Editing details for "${client?.name ?? ''}".`}
                    </SheetDescription>
                </SheetHeader>

                {mode === 'edit' && isLoadingClientDetail ? (
                    <div className="py-12 flex items-center justify-center">
                        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                    </div>
                ) : mode === 'edit' && isClientDetailError ? (
                    <div className="py-6">
                        <div className="rounded-md border border-destructive/30 bg-destructive/10 p-4 text-destructive">
                            {(clientDetailError as any)?.message || 'Failed to load client details.'}
                        </div>
                        <div className="mt-4 flex gap-2">
                            <Button variant="outline" onClick={() => refetchClientDetail()}>Retry</Button>
                            <Button variant="ghost" onClick={() => onOpenChange(false)}>Close</Button>
                        </div>
                    </div>
                ) : (
                    <Form {...clientForm}>
                        <form noValidate onSubmit={onSubmit} className="grid gap-6 py-6">
                            <div className="space-y-4">
                                <h3 className="text-lg font-medium">Organization Details</h3>
                                <FormField
                                    control={clientForm.control}
                                    name="name"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel className="required">Organization Name</FormLabel>
                                            <FormControl>
                                                <Input {...field} id="client-name" placeholder="e.g., Acme Corporation" />
                                            </FormControl>
                                            <FormMessage className='errorMsg' />
                                        </FormItem>
                                    )}
                                />
                                <div className="grid grid-cols-2 gap-4">
                                    <FormField
                                        control={clientForm.control}
                                        name="status"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel className="required">Status</FormLabel>
                                                <Select value={field.value as any} onValueChange={field.onChange}>
                                                    <SelectTrigger id="client-status"><SelectValue placeholder="Select status" /></SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="Active">Active</SelectItem>
                                                        <SelectItem value="Pending">Pending</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                                <FormMessage className='errorMsg' />
                                            </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={clientForm.control}
                                        name="billingPlan"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel className="required">Billing Plan</FormLabel>
                                                <Select value={field.value as any} onValueChange={field.onChange}>
                                                    <SelectTrigger id="billing-plan"><SelectValue placeholder="Select plan" /></SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="Free">Free</SelectItem>
                                                        <SelectItem value="Trial">Trial</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                                <FormMessage className='errorMsg' />
                                            </FormItem>
                                        )}
                                    />
                                </div>
                             
                                <FormField
                                    control={clientForm.control}
                                    name="website"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel className='required'>Website</FormLabel>
                                            <FormControl>
                                                <Input {...field} id="website" placeholder="https://acme.com" />
                                            </FormControl>
                                            <FormMessage className='errorMsg' />
                                        </FormItem>
                                    )}
                                />
                                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                   <FormField
                                        control={clientForm.control}
                                        name="address"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Address</FormLabel>
                                                <FormControl>
                                                    <Textarea {...field} id="address" placeholder="123 Main St, Anytown, USA" maxLength={500} rows={3} />
                                                </FormControl>
                                                <FormMessage className='errorMsg' />
                                            </FormItem>
                                        )}
                                    />
                                   <FormField
                                        control={clientForm.control}
                                        name="zipCode"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel className='required'>Zipcode</FormLabel>
                                                <FormControl>
                                                    <Input {...field} id="zipcode" placeholder="123456" maxLength={6} />
                                                </FormControl>
                                                <FormMessage className='errorMsg' />
                                            </FormItem>
                                        )}
                                    />
                                  
                                   
                                </div>
                            </div>

                            <Separator />

                            <div className="space-y-4">
                                <h3 className="text-lg font-medium">Primary Contact</h3>
                                <FormField
                                    control={clientForm.control}
                                    name="primaryContact.name"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel className='required'>Full Name</FormLabel>
                                            <FormControl>
                                                <Input {...field} id="primary-contact-name" placeholder="Jane Doe" />
                                            </FormControl>
                                            <FormMessage className='errorMsg' />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={clientForm.control}
                                    name="primaryContact.email"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel className='required'>Email Address</FormLabel>
                                            <FormControl>
                                                <Input {...field} id="primary-contact-email" type="email" placeholder="jane.doe@acme.com" />
                                            </FormControl>
                                            <FormMessage className='errorMsg' />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={clientForm.control}
                                    name="primaryContact.phone"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Phone Number (Optional)</FormLabel>
                                            <FormControl>
                                                <Input {...field} id="primary-contact-phone" placeholder="+1 555 123 4567" />
                                            </FormControl>
                                            <FormMessage className='errorMsg' />
                                        </FormItem>
                                    )}
                                />
                            </div>

                            <Separator />

                            <div className="space-y-4">
                                <h3 className="text-lg font-medium">Secondary Contact</h3>
                                <FormField
                                    control={clientForm.control}
                                    name="secondaryContact.name"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Full Name</FormLabel>
                                            <FormControl>
                                                <Input {...field} id="secondary-contact-name" placeholder="John Smith" />
                                            </FormControl>
                                            <FormMessage className='errorMsg' />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={clientForm.control}
                                    name="secondaryContact.email"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Email Address</FormLabel>
                                            <FormControl>
                                                <Input {...field} id="secondary-contact-email" type="email" placeholder="john.smith@acme.com" />
                                            </FormControl>
                                            <FormMessage className='errorMsg' />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={clientForm.control}
                                    name="secondaryContact.phone"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Phone Number (Optional)</FormLabel>
                                            <FormControl>
                                                <Input {...field} id="secondary-contact-phone" placeholder="+1 555 987 6543" />
                                            </FormControl>
                                            <FormMessage className='errorMsg' />

                                        </FormItem>
                                    )}
                                />
                            </div>

                            <SheetFooter className="pt-6">
                                <Button variant="outline" type="button" onClick={() => onOpenChange(false)}>
                                    Cancel
                                </Button>
                                <Button type="submit">{mode === 'add' ? 'Create Client' : 'Save Changes'}</Button>
                            </SheetFooter>
                        </form>
                    </Form>
                )}
            </SheetContent>
        </Sheet>
    );
}

export default ClientFormSheet;


