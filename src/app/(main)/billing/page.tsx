"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { CreditCard, Eye, Download, Trash2, Plus } from "lucide-react";
import { mockInvoices } from "./billing-data";
import {
  DateRangePicker,
  type DateRangePickerValue,
} from "@/components/ui/date-range-picker";

type BillingContact = {
  name: string;
  email: string;
  phone?: string;
  alertEmails: string[];
};

const initialContact: BillingContact = {
  name: "Charlie",
  email: "charlie@solutions.com",
  phone: "",
  alertEmails: ["name@example.com"],
};

export default function BillingPage() {
  const router = useRouter();
  const [contact, setContact] = useState<BillingContact>(initialContact);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [invoiceDateRange, setInvoiceDateRange] = useState<DateRangePickerValue | null>(null);

  const handleAlertEmailChange = (index: number, value: string) => {
    setContact((prev) => {
      const next = [...prev.alertEmails];
      next[index] = value;
      return { ...prev, alertEmails: next };
    });
  };

  const handleAddAlertEmail = () => {
    setContact((prev) =>
      prev.alertEmails.length >= 5
        ? prev
        : { ...prev, alertEmails: [...prev.alertEmails, ""] }
    );
  };

  const handleRemoveAlertEmail = (index: number) => {
    setContact((prev) => ({
      ...prev,
      alertEmails: prev.alertEmails.filter((_, i) => i !== index),
    }));
  };

  const handleSaveBilling = () => {
    // In a real app, persist changes via API here.
    setIsEditOpen(false);
  };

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

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold">
                Current Plan
              </CardTitle>
              <CardDescription className="text-[#6B7280]">
                Your organization&apos;s active subscription.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-0 space-y-2">
              <div className="text-2xl font-semibold tracking-tight">
                Bronze
              </div>
              <p className="text-sm text-[#6B7280]">
                Your plan renews next on July 15, 2024.
              </p>
              <Button variant="outline" className="mt-3">
                Change Plan
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold">
                Billing Information
              </CardTitle>
              <CardDescription className="text-[#6B7280]">
                The contact for your invoices.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-0 space-y-1">
              <p className="text-sm font-medium text-foreground">{contact.name}</p>
              <p className="text-sm text-[#6B7280]">{contact.email}</p>
              {contact.phone && (
                <p className="text-sm text-muted-foreground">{contact.phone}</p>
              )}
              <Button
                variant="outline"
                size="sm"
                className="mt-3"
                onClick={() => setIsEditOpen(true)}
              >
                Update Information
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold">
                Payment Method
              </CardTitle>
              <CardDescription className="text-[#6B7280]">
                The card used for payments.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-0 space-y-2">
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
              <Button variant="outline" size="sm" className="mt-3">
                Update Payment
              </Button>
            </CardContent>
          </Card>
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
            <DateRangePicker
              value={invoiceDateRange}
              onChange={(range) => setInvoiceDateRange(range)}
              placeholder="Pick a date"
              numberOfMonths={1}
              showApplyButton
              className="w-full sm:w-auto h-10 sm:min-w-[260px] sm:w-[260px] md:min-w-[280px] md:w-[280px] justify-start gap-2 px-3 text-[#6B7280]"
            />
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
                  {mockInvoices.map((invoice) => (
                    <TableRow key={invoice.id}>
                      <TableCell className="font-medium">
                        {invoice.number}
                      </TableCell>
                      <TableCell>{invoice.date}</TableCell>
                      <TableCell>{invoice.amount}</TableCell>
                      <TableCell>
                        <Badge
                          className="rounded-full px-3 py-1 text-xs font-medium bg-green-100 text-green-800 border-0 dark:bg-green-900/30 dark:text-green-200"
                        >
                          Paid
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
                          >
                            <Download className="h-4 w-4" />
                            <span className="sr-only">Download invoice</span>
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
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

          <div className="space-y-6 pr-1">
            <section>
              <h3 className="text-sm font-semibold text-foreground mb-3">
                Billing Contact
              </h3>
              <div className="space-y-4">
                <div className="space-y-1">
                  <Label htmlFor="billing-name">Full Name</Label>
                  <Input
                    id="billing-name"
                    value={contact.name}
                    onChange={(e) =>
                      setContact((prev) => ({ ...prev, name: e.target.value }))
                    }
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="billing-email">Email</Label>
                  <Input
                    id="billing-email"
                    type="email"
                    value={contact.email}
                    onChange={(e) =>
                      setContact((prev) => ({ ...prev, email: e.target.value }))
                    }
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="billing-phone">Phone</Label>
                  <Input
                    id="billing-phone"
                    value={contact.phone ?? ""}
                    onChange={(e) =>
                      setContact((prev) => ({ ...prev, phone: e.target.value }))
                    }
                  />
                </div>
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
                {contact.alertEmails.map((email, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <Input
                      type="email"
                      aria-label="Billing alert email"
                      value={email}
                      onChange={(e) =>
                        handleAlertEmailChange(index, e.target.value)
                      }
                      placeholder="name@example.com"
                    />
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive"
                      onClick={() => handleRemoveAlertEmail(index)}
                    >
                      <Trash2 className="h-4 w-4" />
                      <span className="sr-only">Remove email</span>
                    </Button>
                  </div>
                ))}
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-3 flex items-center gap-2"
                onClick={handleAddAlertEmail}
                disabled={contact.alertEmails.length >= 5}
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full border border-muted-foreground/40 text-muted-foreground">
                  <Plus className="h-3 w-3" strokeWidth={2.5} />
                </span>
                <span>Add Email</span>
              </Button>
            </section>
          </div>

          <SheetFooter className="mt-8 sm:space-x-3 mb-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsEditOpen(false)}
            >
              Cancel
            </Button>
            <Button type="button" onClick={handleSaveBilling}>
              Save Changes
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </>
  );
}

