
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { apiGet, apiPut } from "@/lib/api-client";
import { Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

// Define the validation schema
const contactSchema = z.object({
  fullName: z.string().min(1, "Full Name is required"),
  email: z.string().min(1, "Email is required").email("Invalid email format"),
  phoneNumber: z.string().optional(),
});

const secondaryContactSchema = z.object({
  fullName: z.string().optional(),
  email: z
    .string()
    .email("Invalid email format")
    .optional()
    .or(z.literal("")),
  phoneNumber: z.string().optional(),
});

const organizationSchema = z.object({
  organizationName: z.string().optional(),
  website: z.string().optional().or(z.literal("")),
  address: z.string().optional(),
  zipCode: z.string().optional(),
  primaryContact: contactSchema,
  secondaryContact: secondaryContactSchema,
});

type OrganizationFormValues = z.infer<typeof organizationSchema>;

import { updateOrganizationDetails } from "@/features/admin/api/org-detail.api";

export default function OrganizationDetailsPage() {
  const [loading, setLoading] = useState(true);
  const [initialData, setInitialData] = useState<OrganizationFormValues | null>(null);
  const { toast } = useToast();
  const router = useRouter();

  const form = useForm<OrganizationFormValues>({
    resolver: zodResolver(organizationSchema),
    defaultValues: {
      organizationName: "",
      website: "",
      address: "",
      zipCode: "",
      primaryContact: {
        fullName: "",
        email: "",
        phoneNumber: "",
      },
      secondaryContact: {
        fullName: "",
        email: "",
        phoneNumber: "",
      },
    },
  });

  // Fetch organization details on mount
  useEffect(() => {
    const fetchOrganizationDetails = async () => {
      try {
        setLoading(true);
        // Assuming GET returns a similar structure or we map it
        // The endpoint might be /workspaces/organization-profile based on PUT
        const data: any = await apiGet("/organization-admin/organization");

        // Map API response to form values
        // Assuming response structure matches DTO or needs mapping
        // We handle potential differences here. 
        // If GET returns "name" instead of "fullName", we map it.
        // If GET returns "phone" instead of "phoneNumber", we map it.

        if (data) {
          const orgName = data.data?.name === "87561AC7-3514-4937-86A6-A124B7B0C1E4" ? "" : (data.data?.name || "");
          const mappedData = {
            organizationName: orgName,
            website: data.data?.website || "",
            address: data.data?.address || "",
            zipCode: data.data?.zipCode || "",
            primaryContact: {
              fullName: data.data?.primaryContact?.name || "",
              email: data.data?.primaryContact?.email || "",
              phoneNumber: data.data?.primaryContact?.phone || "",
            },
            secondaryContact: {
              fullName: data.data?.secondaryContact?.name || "",
              email: data.data?.secondaryContact?.email || "",
              phoneNumber: data.data?.secondaryContact?.phone || "",
            },
          };

          setInitialData(mappedData);
          form.reset(mappedData);
        }
      } catch (error) {
        console.error("Failed to fetch organization details:", error);
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to load organization details.",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchOrganizationDetails();
  }, [form, toast]);

  const onSubmit = async (data: OrganizationFormValues) => {
    try {
      // Direct mapping since our form structure matches the required DTO
      await updateOrganizationDetails(data);
      setInitialData(data);

      toast({
        title: "Organization Updated",
        description: "Your organization's details have been successfully updated.",
      });
    } catch (error: any) {
      console.error("Failed to update organization:", error);
      let errorMessage = 'There was an error updating your organizations details.';
      if (error instanceof Error) {
        try {
          const errorData = JSON.parse(error.message);
          errorMessage = errorData?.error || errorData.message || error.message;

          if (Array.isArray(errorData.details) && errorData.details.length > 0) {
            const details = errorData?.details?.map((e: any) => e.message).join(', ');
            errorMessage = `${errorMessage}: ${details}`;
          }
        } catch {
          errorMessage = error.message;
        }
      }
      toast({
        variant: "destructive",
        title: "Update Failed",
        description: errorMessage,
      });
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto p-4 md:p-8">
        <Skeleton className="h-10 w-1/3 mb-2" />
        <Skeleton className="h-5 w-2/3 mb-8" />
        <Card>
          <CardHeader>
            <Skeleton className="h-8 w-1/4" />
            <Skeleton className="h-4 w-1/2" />
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-10 w-full" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-10 w-full" />
            </div>
          </CardContent>
          <CardFooter>
            <Skeleton className="h-10 w-32" />
          </CardFooter>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 md:p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Organization Details</h1>
        <p className="text-sm md:text-base text-slate-700">
          Manage your organization's profile and settings.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle style={{ marginBottom: 0 }}>Profile</CardTitle>
          <CardDescription className="text-sm text-slate-700">
            Update your organization's public details here.
          </CardDescription>
        </CardHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardContent className="space-y-8">
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-black">
                  Organization Details
                </h3>
                <div className="grid md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="organizationName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          Organization Name
                        </FormLabel>
                        <FormControl>
                          <Input placeholder="Enter organization name" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="website"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          Website
                        </FormLabel>
                        <FormControl>
                          <Input placeholder="Enter website URL" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <div className="grid md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="address"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          Address
                        </FormLabel>
                        <FormControl>
                          <Input placeholder="Enter address" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="zipCode"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          Zip Code
                        </FormLabel>
                        <FormControl>
                          <Input placeholder="Enter zip code" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              <Separator />

              <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <h3 className="text-lg font-medium text-black">
                    Primary Contact
                  </h3>
                  <FormField
                    control={form.control}
                    name="primaryContact.fullName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          Full Name <span className="text-red-700 font-semibold" aria-hidden="true">*</span>
                        </FormLabel>
                        <FormControl>
                          <Input placeholder="Full Name" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="primaryContact.email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          Email <span className="text-red-700 font-semibold" aria-hidden="true">*</span>
                        </FormLabel>
                        <FormControl>
                          <Input placeholder="Email" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="primaryContact.phoneNumber"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          Phone
                        </FormLabel>
                        <FormControl>
                          <Input placeholder="Phone Number" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="space-y-4">
                  <h3 className="text-lg font-medium text-black">
                    Secondary Contact
                  </h3>
                  <FormField
                    control={form.control}
                    name="secondaryContact.fullName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Full Name</FormLabel>
                        <FormControl>
                          <Input placeholder="Full Name" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="secondaryContact.email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl>
                          <Input placeholder="Email" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="secondaryContact.phoneNumber"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phone</FormLabel>
                        <FormControl>
                          <Input placeholder="Phone Number" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  if (initialData) {
                    form.reset(initialData);
                  }
                }}
                disabled={form.formState.isSubmitting}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Save Changes
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>
    </div>
  );
}
