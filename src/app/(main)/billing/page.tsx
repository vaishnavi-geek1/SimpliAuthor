"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { CreditCard, Eye, Download, Trash2, Plus } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import {
  fetchBillingContact,
  updateBillingContact,
  fetchOrgSubscription,
  fetchOrgInvoices,
  downloadInvoice,
  type BillingContact,
  type BillingContactResponse,
  type NormalizedInvoice,
} from "@/features/billing/api/billing.api";
import {
  DateRangePicker,
  type DateRangePickerValue,
} from "@/components/ui/date-range-picker";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isValidEmail(email: string): boolean {
  return EMAIL_REGEX.test(email.trim());
}

const billingContactSchema = z.object({
  fullName: z.string().min(1, "Full name is required"),
  email: z.string().min(1, "Email is required").email("Please enter a valid email address"),
  phone: z
    .string()
    .optional()
    .refine(
      (val) => !val || /^\d{10}$/.test(val),
      "Phone number must be exactly 10 digits"
    ),
});

type BillingFormValues = z.infer<typeof billingContactSchema>;

export default function BillingPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [savedContact, setSavedContact] = useState<BillingContact>({
    fullName: "",
    email: "",
    phone: "",
    alertEmails: [],
  });
  const [draftAlertEmails, setDraftAlertEmails] = useState<string[]>([]);
  const [planName, setPlanName] = useState<string>("");
  const [nextRenewalDate, setNextRenewalDate] = useState<string | null>(null);
  const [isFreePlan, setIsFreePlan] = useState<boolean>(false);
  const [canUpgrade, setCanUpgrade] = useState<boolean>(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [duplicateEmailError, setDuplicateEmailError] = useState<string | null>(null);
  const [isLoadingContact, setIsLoadingContact] = useState<boolean>(true);
  const [isLoadingSubscription, setIsLoadingSubscription] = useState<boolean>(true);
  const [invoiceDateRange, setInvoiceDateRange] = useState<DateRangePickerValue | null>(null);
  const [invoices, setInvoices] = useState<NormalizedInvoice[]>([]);
  const [invoicesTotal, setInvoicesTotal] = useState<number>(0);
  const [invoicesPage] = useState<number>(0);
  const [invoicesPageSize] = useState<number>(10);
  const [isLoadingInvoices, setIsLoadingInvoices] = useState<boolean>(false);

  const billingForm = useForm<BillingFormValues>({
    resolver: zodResolver(billingContactSchema),
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
    },
  });

  const primaryEmailValue =
    billingForm.watch("email")?.trim().toLowerCase() ?? "";

  useEffect(() => {
    fetchBillingContact()
      .then((data) => {
        setSavedContact({
          fullName: data.fullName,
          email: data.email,
          phone: data.phone ?? "",
          alertEmails: data.alertEmails ?? [],
        });
      })
      .catch((err) => {
        // eslint-disable-next-line no-console
        console.error("Failed to load billing contact", err);
      })
      .finally(() => {
        setIsLoadingContact(false);
      });

    fetchOrgSubscription()
      .then((sub) => {
        setPlanName(sub.planName);
        setNextRenewalDate(sub.nextRenewalDate);
        setIsFreePlan(sub.isFree);
        setCanUpgrade(sub.canUpgrade);
      })
      .catch((err) => {
        const status = (err as { status?: number } | undefined)?.status;
        if (status === 403) {
          toast({
            title: "Access restricted",
            description: "You are not authorized to view billing information.",
            variant: "destructive",
          });
          router.replace("/");
        } else {
          // eslint-disable-next-line no-console
          console.error("Failed to load subscription", err);
        }
      })
      .finally(() => {
        setIsLoadingSubscription(false);
      });
  }, [router, toast]);

  const displayPlanName = (() => {
    const trimmed = planName?.trim() ?? "";
    if (!trimmed) return "FREEMIUM";

    // Show all plan names in a consistent Title Case style.
    // Examples:
    // - "INDIVIDUAL" -> "Individual"
    // - "FREEMIUM"   -> "Freemium"
    // - "ENTERPRISE PLUS" -> "Enterprise Plus"
    return trimmed
      .toLowerCase()
      .split(" ")
      .filter(Boolean)
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  })();

  const openEditPanel = () => {
    billingForm.reset({
      fullName: savedContact.fullName,
      email: savedContact.email,
      phone: savedContact.phone ?? "",
    });
    setDraftAlertEmails([...savedContact.alertEmails]);
    setDuplicateEmailError(null);
    setIsEditOpen(true);
  };

  const handleAlertEmailChange = (index: number, value: string) => {
    setDraftAlertEmails((prev) => {
      const next = [...prev];
      next[index] = value;
      return next;
    });
  };

  const handleAddAlertEmail = () => {
    setDraftAlertEmails((prev) => {
      if (prev.length >= 5) {
        toast({
          title: "Validation error",
          description: "You can add up to 5 billing alert emails.",
          variant: "destructive",
        });
        return prev;
      }
      return [...prev, ""];
    });
  };

  const handleRemoveAlertEmail = (index: number) => {
    setDraftAlertEmails((prev) => prev.filter((_, i) => i !== index));
  };

  const onSubmitBilling = async (data: BillingFormValues) => {
    const alertEmails = draftAlertEmails.map((e) => e.trim()).filter(Boolean);
    const email = data.email.trim();

    const normalizedAll = [email, ...alertEmails].map((e) => e.toLowerCase());
    setDuplicateEmailError(null);
    const hasDuplicates = normalizedAll.some(
      (e, i) => normalizedAll.indexOf(e) !== i,
    );
    if (hasDuplicates) {
      setDuplicateEmailError("Duplicate emails are not allowed. Primary and alert emails must be unique.");
      return;
    }

    const invalidAlertIndex = alertEmails.findIndex((e) => !isValidEmail(e));
    if (invalidAlertIndex !== -1) {
      return;
    }

    const trimmedFullName = data.fullName.trim();
    const trimmedPhone = data.phone?.trim() ?? "";

    const alertsChanged =
      alertEmails.length !== savedContact.alertEmails.length ||
      alertEmails.some(
        (e, index) => e !== (savedContact.alertEmails[index] ?? ""),
      );

    const contactChanged =
      trimmedFullName !== (savedContact.fullName ?? "") ||
      email !== (savedContact.email ?? "") ||
      trimmedPhone !== (savedContact.phone ?? "");

    // If nothing actually changed, just close without calling the API.
    if (!alertsChanged && !contactChanged) {
      setIsEditOpen(false);
      return;
    }

    setIsSaving(true);
    try {
      const res = await updateBillingContact({
        fullName: trimmedFullName,
        email,
        phone: trimmedPhone,
        alertEmails,
      });
      const responseData = (res as BillingContactResponse)?.data;
      if (responseData) {
        setSavedContact({
          fullName: responseData.fullName ?? data.fullName,
          email: responseData.email ?? email,
          phone: responseData.phone ?? data.phone ?? "",
          alertEmails: Array.isArray(responseData.alertEmails) ? responseData.alertEmails : alertEmails,
        });
      }
      toast({
        title: "Success",
        description: "Billing contact details have been updated.",
      });
      setIsEditOpen(false);
    } catch (err: unknown) {
      const message = err && typeof err === "object" && "message" in err ? String((err as { message: string }).message) : "Failed to update billing contact. Please try again.";
      toast({
        title: "Error",
        description: message,
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  useEffect(() => {
    const loadInvoices = async () => {
      setIsLoadingInvoices(true);
      try {
        const fromDate =
          invoiceDateRange?.from
            ? format(invoiceDateRange.from, "yyyy-MM-dd")
            : null;
        const toDate =
          invoiceDateRange?.to
            ? format(invoiceDateRange.to, "yyyy-MM-dd")
            : null;

        const { items, total } = await fetchOrgInvoices({
          fromDate,
          toDate,
          page: invoicesPage,
          size: invoicesPageSize,
        });
        setInvoices(items);
        setInvoicesTotal(total);
      } catch (err) {
        // eslint-disable-next-line no-console
        console.error("Failed to load invoices", err);
        let description = "We were unable to load your invoice history.";
        if (err instanceof Error && err.message) {
          try {
            const parsed = JSON.parse(err.message);
            description = parsed?.message ?? err.message;
          } catch {
            description = err.message;
          }
        }
        toast({
          title: "Error loading invoices",
          description,
          variant: "destructive",
        });
      } finally {
        setIsLoadingInvoices(false);
      }
    };

    loadInvoices();
  }, [invoiceDateRange, invoicesPage, invoicesPageSize, toast]);

  return (
    <>
      <div className="container-fluid mx-auto p-4 md:p-8 pb-10">
        <div className="mb-6">
          <h1 className="text-2xl md:text-3xl font-semibold text-foreground">
            Billing
          </h1>
          <p className="mt-1 text-sm md:text-base text-muted-foreground">
            Manage your subscription, view invoices, and configure billing settings.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <Card>
            <CardHeader className="pb-4 space-y-1.5">
              <CardTitle
                className="text-base font-semibold"
                style={{ marginBottom: 0 }}
              >
                Current Plan
              </CardTitle>
              <CardDescription className="text-[#6B7280]">
                Your organization&apos;s active subscription.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-0 space-y-3">
              {isLoadingSubscription ? (
                <div className="space-y-2">
                  <Skeleton className="h-8 w-32" />
                  <Skeleton className="h-4 w-48" />
                  <Skeleton className="h-9 w-28 mt-5" />
                </div>
              ) : (
                <>
                  <div className="space-y-0.5">
                    <div className="text-2xl font-semibold tracking-tight">
                      {displayPlanName}
                    </div>
                    <p className="text-sm text-[#6B7280]">
                      {isFreePlan
                        ? "No renewal required."
                        : nextRenewalDate
                          ? `Your plan renews next on ${format(
                            new Date(nextRenewalDate),
                            "MMMM d, yyyy",
                          )}.`
                          : "Renewal date not available."}
                    </p>
                  </div>
                  {canUpgrade && (
                    <Button
                      variant="secondary"
                      className="mt-5"
                      onClick={() => router.push("/subscriptions")}
                    >
                      Change Plan
                    </Button>
                  )}
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-4 space-y-1.5">
              <CardTitle
                className="text-base font-semibold"
                style={{ marginBottom: 0 }}
              >
                Billing Information
              </CardTitle>
              <CardDescription className="text-[#6B7280]">
                The contact for your invoices.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-0 space-y-3">
              {isLoadingContact ? (
                <div className="space-y-2">
                  <Skeleton className="h-4 w-40" />
                  <Skeleton className="h-4 w-52" />
                  <Skeleton className="h-9 w-36 mt-5" />
                </div>
              ) : (
                <>
                  <div className="space-y-0.5">
                    <p className="text-sm font-medium text-foreground">{savedContact.fullName}</p>
                    <p className="text-sm text-[#6B7280]">{savedContact.email}</p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-5"
                    onClick={openEditPanel}
                  >
                    Update Information
                  </Button>
                </>
              )}
            </CardContent>
          </Card>

          {/* <Card>
            <CardHeader className="pb-4 space-y-1.5">
              <CardTitle
                className="text-base font-semibold"
                style={{ marginBottom: 0 }}
              >
                Payment Method
              </CardTitle>
              <CardDescription className="text-[#6B7280]">
                The card used for payments.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-0 space-y-3">
              <div className="flex items-center gap-3 text-sm">
                <div className="flex h-9 w-9 items-center justify-center rounded-md border bg-muted">
                  <CreditCard className="h-4 w-4" />
                </div>
                <div>
                  <p className="font-medium text-foreground">Visa ending in 4242</p>
                  <p className="text-xs text-[#6B7280]">
                    Expires 12/2026
                  </p>
                </div>
              </div>
              <Button variant="outline" size="sm" className="mt-5">
                Update Payment
              </Button>
            </CardContent>
          </Card> */}
        </div>

        <Card>
          <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:space-y-0">
            <div>
              <CardTitle className="text-base font-semibold">
                Invoice History
              </CardTitle>
              <CardDescription className="text-[#6B7280]">
                Review and download your past invoices.
              </CardDescription>
            </div>
            <div className="flex justify-end gap-2 w-full sm:w-auto">
              <DateRangePicker
                value={invoiceDateRange}
                onChange={(range) => setInvoiceDateRange(range)}
                placeholder="All Records"
                numberOfMonths={2}
                showApplyButton
                className="h-10 min-w-[240px] w-[240px] justify-start gap-2 px-3"
              />
              {(invoiceDateRange?.from || invoiceDateRange?.to) && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="font-semibold"
                  onClick={() => setInvoiceDateRange(null)}
                >
                  Show All
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <div className="max-h-[50vh] sm:max-h-none overflow-y-auto pr-1">
              <Table className="min-w-[520px]">
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-[#6B7280]">Invoice</TableHead>
                    <TableHead className="text-[#6B7280]">Date</TableHead>
                    <TableHead className="text-[#6B7280]">Amount</TableHead>
                    <TableHead className="text-[#6B7280]">Status</TableHead>
                    <TableHead className="text-right text-[#6B7280]">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoadingInvoices ? (
                    Array.from({ length: 5 }).map((_, i) => (
                      <TableRow key={`inv-skel-${i}`}>
                        <TableCell><div className="h-4 w-24 rounded bg-muted animate-pulse" /></TableCell>
                        <TableCell><div className="h-4 w-28 rounded bg-muted animate-pulse" /></TableCell>
                        <TableCell><div className="h-4 w-20 rounded bg-muted animate-pulse" /></TableCell>
                        <TableCell><div className="h-4 w-16 rounded bg-muted animate-pulse" /></TableCell>
                        <TableCell />
                      </TableRow>
                    ))
                  ) : invoices.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="py-6 text-center text-sm text-muted-foreground">
                        No invoices found for the selected period.
                      </TableCell>
                    </TableRow>
                  ) : (
                    invoices.map((invoice) => (
                      <TableRow key={invoice.id}>
                        <TableCell className="font-medium">
                          {invoice.number}
                        </TableCell>
                        <TableCell>
                          {format(new Date(invoice.date), "dd MMM yyyy, h:mm a")}
                        </TableCell>
                        <TableCell>{invoice.amount}</TableCell>
                        <TableCell>
                          <Badge
                            className="rounded-full px-3 py-1 text-xs font-medium bg-green-100 text-green-800 border-0 dark:bg-green-900/30 dark:text-green-200"
                          >
                            {invoice.status.toLowerCase() === "due"
                              ? "Due"
                              : "Paid"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() =>
                                router.push(`/billing/invoices/${invoice.id}`)
                              }
                            >
                              <Eye className="h-4 w-4" />
                              <span className="sr-only">View invoice</span>
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              onClick={async () => {
                                try {
                                  await downloadInvoice(invoice.id);
                                  toast({
                                    title: "Success",
                                    description: "Invoice downloaded successfully.",
                                  });
                                } catch (error) {
                                  console.error("Failed to download invoice", error);
                                  let description =
                                    "Failed to download invoice. Please try again.";
                                  if (error instanceof Error && error.message) {
                                    try {
                                      const parsed = JSON.parse(error.message);
                                      description = parsed?.message ?? error.message;
                                    } catch {
                                      description = error.message;
                                    }
                                  }
                                  toast({
                                    variant: "destructive",
                                    title: "Download Failed",
                                    description,
                                  });
                                }
                              }}
                            >
                              <Download className="h-4 w-4" />
                              <span className="sr-only">Download invoice</span>
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>

      <Sheet open={isEditOpen} onOpenChange={setIsEditOpen}>
        <SheetContent className="sm:max-w-lg overflow-y-auto">
          <SheetHeader className="mb-4">
            <SheetTitle>Update Billing Information</SheetTitle>
            <SheetDescription className="text-sm text-[#6B7280]">
              Change the contact details for your invoices and payment alerts.
            </SheetDescription>
          </SheetHeader>

          <Form {...billingForm}>
            <form
              onSubmit={billingForm.handleSubmit(onSubmitBilling)}
              noValidate
              className="space-y-6 pr-1"
            >
              <section>
                <h3 className="text-sm font-semibold text-foreground mb-3">
                  Billing Contact
                </h3>
                <div className="space-y-4">
                  <FormField
                    control={billingForm.control}
                    name="fullName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          Full Name{" "}
                          <span className="text-red-700 font-semibold" aria-hidden="true">
                            *
                          </span>
                        </FormLabel>
                        <FormControl>
                          <Input
                            id="billing-name"
                            placeholder="Enter full name"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={billingForm.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          Email{" "}
                          <span className="text-red-700 font-semibold" aria-hidden="true">
                            *
                          </span>
                        </FormLabel>
                        <FormControl>
                          <Input
                            id="billing-email"
                            type="text"
                            inputMode="email"
                            autoComplete="email"
                            placeholder="Enter email address"
                            {...field}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                              }
                            }}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={billingForm.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phone</FormLabel>
                        <FormControl>
                          <Input
                            id="billing-phone"
                            placeholder="Enter 10 digit phone number"
                            inputMode="numeric"
                            maxLength={10}
                            {...field}
                            onChange={(e) => {
                              const onlyDigits = e.target.value.replace(/\D/g, "");
                              field.onChange(onlyDigits);
                            }}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </section>

              <section>
                <h3 className="text-sm font-semibold text-foreground mb-1">
                  Billing Alert Emails
                </h3>
                <p className="text-xs text-[#6B7280] mb-3">
                  Add up to 5 email addresses to receive payment notifications.
                </p>
                <div className="space-y-3">
                  {draftAlertEmails.map((email, index) => {
                    const trimmed = email.trim();
                    const lower = trimmed.toLowerCase();

                    const otherAlertsLower = draftAlertEmails
                      .map((e, i) => (i === index ? null : e.trim().toLowerCase()))
                      .filter((e): e is string => !!e);

                    const isFormatInvalid =
                      trimmed.length > 0 && !isValidEmail(trimmed);
                    const isDuplicate =
                      lower.length > 0 &&
                      (lower === primaryEmailValue ||
                        otherAlertsLower.includes(lower));

                    const showError = isFormatInvalid || isDuplicate;

                    return (
                      <div key={index} className="space-y-1">
                        <div className="flex items-center gap-2">
                          <Input
                            type="text"
                            inputMode="email"
                            autoComplete="email"
                            aria-label="Billing alert email"
                            value={email}
                            onChange={(e) => {
                              handleAlertEmailChange(index, e.target.value);
                              if (duplicateEmailError) setDuplicateEmailError(null);
                            }}
                            placeholder="Enter email address"
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                              }
                            }}
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-destructive"
                            onClick={() => handleRemoveAlertEmail(index)}
                          >
                            <Trash2 className="h-4 w-4" />
                            <span className="sr-only">Remove email</span>
                          </Button>
                        </div>
                        {showError && (
                          <p className="text-xs text-destructive">
                            {isFormatInvalid
                              ? "Please enter a valid email address."
                              : "Duplicate email. This address is already added."}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="mt-3 flex items-center gap-2"
                  onClick={handleAddAlertEmail}
                >
                  <span className="flex h-5 w-5 items-center justify-center rounded-full border border-muted-foreground/40 text-muted-foreground">
                    <Plus className="h-3 w-3" strokeWidth={2.5} />
                  </span>
                  <span>Add Email</span>
                </Button>
                {duplicateEmailError && (
                  <p className="text-sm text-red-700 font-semibold mt-4" role="alert">
                    {duplicateEmailError}
                  </p>
                )}
              </section>

              <SheetFooter className="mt-8 sm:space-x-3 mb-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsEditOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isSaving}>
                  {isSaving ? "Saving…" : "Save Changes"}
                </Button>
              </SheetFooter>
            </form>
          </Form>
        </SheetContent>
      </Sheet>
    </>
  );
}

