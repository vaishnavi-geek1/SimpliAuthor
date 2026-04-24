 "use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Download, Printer } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useUser, useUserRole } from "@/hooks/use-cookie";
import {
  fetchOrgInvoiceById,
  downloadInvoice,
  openInvoicePdfForPrint,
  type NormalizedInvoice,
} from "@/features/billing/api/billing.api";

export default function InvoicePreviewPage() {
  const router = useRouter();
  const params = useParams();
  const { toast } = useToast();
  const [user] = useUser();
  const [userRole] = useUserRole();
  const invoiceId = Array.isArray(params.invoiceId)
    ? params.invoiceId[0]
    : params.invoiceId;

  const [invoice, setInvoice] = useState<NormalizedInvoice | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isDownloading, setIsDownloading] = useState<boolean>(false);
const [isPrinting, setIsPrinting] = useState<boolean>(false);
  const organizationLogin: string =
    invoice?.billingDetailsFull?.orgName ||
    invoice?.billingDetailsFull?.name ||
    (user as any)?.tenantId ||
    (user as any)?.organizationName ||
    "";

  const userRoleLabel: string = userRole || "";

  const billingDetailsLine: string =
    invoice?.billingDetailsFull?.email ||
    (invoice?.billingDetails ?? null) ||
    (user as any)?.email ||
    "";

  const invoiceItems =
    invoice?.items && invoice.items.length > 0
      ? invoice.items
      : [
          {
            description: "Invoice item",
            quantity: 1,
            unitPrice: invoice?.amount ?? "$0.00",
            total: invoice?.amount ?? "$0.00",
          },
        ];

  useEffect(() => {
    const loadInvoice = async () => {
      if (typeof invoiceId !== "string") return;
      setIsLoading(true);
      try {
        const data = await fetchOrgInvoiceById(invoiceId);
        setInvoice(data);
      } catch (error) {
        console.error("Failed to load invoice", error);
        let description = "Failed to load invoice details.";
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
          title: "Error",
          description,
        });
      } finally {
        setIsLoading(false);
      }
    };

    loadInvoice();
  }, [invoiceId, toast]);

  const handlePrint = async () => {
    if (typeof invoiceId !== "string") return;
    try {
      setIsPrinting(true);
      await openInvoicePdfForPrint(invoiceId);
    } catch (error) {
      console.error("Failed to open PDF for print", error);
      let description = "Failed to open invoice for printing.";
      if (error instanceof Error && error.message) {
        description = error.message;
      }
      toast({
        variant: "destructive",
        title: "Print failed",
        description,
      });
    } finally {
      setIsPrinting(false);
    }
  };

  const handleDownload = async () => {
    if (typeof invoiceId !== "string") return;
    try {
      setIsDownloading(true);
      await downloadInvoice(invoiceId);
      toast({
        title: "Success",
        description: "Invoice downloaded successfully.",
      });
    } catch (error) {
      console.error("Failed to download invoice", error);
      let description = "Failed to download invoice. Please try again.";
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
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="container-fluid mx-auto p-4 md:p-8 pb-10">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Button
          variant="outline"
          onClick={() => router.push("/billing")}
          className="text-sm font-medium px-4 flex items-center gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Billing
        </Button>
        <div className="flex items-center gap-2 sm:gap-3">
          <Button
            variant="outline"
            onClick={handlePrint}
            className="flex items-center gap-2"
            disabled={isPrinting}
          >
            <Printer className="h-4 w-4" />
            {isPrinting ? "Opening…" : "Print"}
          </Button>
          <Button
            onClick={handleDownload}
            className="flex items-center gap-2"
            disabled={isDownloading}
          >
            <Download className="h-4 w-4" />
            {isDownloading ? "Downloading..." : "Download PDF"}
          </Button>
        </div>
      </div>

      <Card className="w-full">
        <CardContent className="p-4 md:p-8">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-8">
            <div>
              <h1 className="text-2xl font-semibold mb-1">SimpliAuthor</h1>
              
            </div>
            <div className="text-right space-y-1">
              <p className="text-xs tracking-[0.25em] uppercase text-muted-foreground">
                Invoice
              </p>
              <p className="text-sm font-semibold text-[#6B7280]">
                #{invoice?.number ?? (typeof invoiceId === "string" ? invoiceId : "")}
              </p>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-2">
              <p className="text-base font-semibold text-foreground uppercase">
                Bill To
              </p>
              {organizationLogin && (
                <p className="text-sm font-medium text-foreground">
                  {organizationLogin}
                </p>
              )}
              {/* {userRoleLabel && (
                <p className="text-sm text-muted-foreground">
                  {userRoleLabel}
                </p>
              )} */}
              <p className="text-sm text-muted-foreground">
                {invoice?.billingDetailsFull?.address
                  ? invoice.billingDetailsFull.address
                  : ""}
              </p>
              {billingDetailsLine && (
                <p className="text-sm text-muted-foreground">
                  {billingDetailsLine}
                </p>
              )}
            </div>
            <div className="space-y-1 md:text-right">
              <div className="flex md:justify-end gap-8 text-sm">
                <div className="space-y-1">
                  <p className="text-base text-foreground">
                    Invoice Date
                  </p>
                  {/* <p className="text-base font-semibold text-foreground">
                    Due Date
                  </p> */}
                </div>
                <div className="space-y-1">
                  <p className="text-base text-foreground">{invoice?.date ?? ""}</p>
                  <p>{/* Due date intentionally left blank when not provided */}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 border-t pt-6">
            <div className="w-full overflow-x-auto">
              <table className="w-full min-w-[480px] text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="py-2 text-left font-medium text-[#6B7280]">
                      Description
                    </th>
                    <th className="py-2 text-right font-medium text-[#6B7280]">
                      Quantity
                    </th>
                    <th className="py-2 text-right font-medium text-[#6B7280]">
                      Unit Price
                    </th>
                    <th className="py-2 text-right font-medium text-[#6B7280]">
                      Total
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {invoiceItems.map((item, index) => (
                    <tr className="border-b" key={`${item.description}-${index}`}>
                      <td className="py-3">{item.description}</td>
                      <td className="py-3 text-right">{item.quantity}</td>
                      <td className="py-3 text-right">{item.unitPrice}</td>
                      <td className="py-3 text-right">{item.total}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-6 flex flex-col md:flex-row md:items-end md:justify-between gap-6">
              <div className="text-sm text-muted-foreground">
                
              </div>
              <div className="w-full md:w-64 space-y-1 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal:</span>
                  <span>{invoice?.subtotal ?? invoice?.amount ?? "$0.00"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Tax (0%):</span>
                  <span>{invoice?.tax ?? "$0.00"}</span>
                </div>
                <div className="flex justify-between font-semibold mt-1">
                  <span>Total:</span>
                  <span>{invoice?.amount ?? "$0.00"}</span>
                </div>
                <div className="mt-3 flex justify-end">
                  <Badge
                    className="rounded-full px-3 py-1 text-xs font-medium bg-green-100 text-green-800 border-0 dark:bg-green-900/30 dark:text-green-200"
                  >
                    Paid
                  </Badge>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

