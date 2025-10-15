"use client";

import { useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import PendingTab from "./PendingTab";
import ApprovedTab from "./ApprovedTab";
import RejectedTab from "./RejectedTab";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Hourglass, Check, X } from "lucide-react";
import SessionCleanup from "@/components/SessionCleanup";

export default function ApprovalsPage() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const tab = (searchParams.get("tab") || "pending").toLowerCase();

  useEffect(() => {
    if (!searchParams.get("tab")) {
      const sp = new URLSearchParams(searchParams.toString());
      sp.set("tab", "pending");
      router.replace(`${pathname}?${sp.toString()}`);
    }
  }, [router, pathname, searchParams]);

  const onTabChange = (value: string) => {
    const sp = new URLSearchParams(searchParams.toString());
    sp.set("tab", value);
    router.replace(`${pathname}?${sp.toString()}`);
  };

  return (
    <div className="container-fluid mx-auto p-4 md:p-8">
      <SessionCleanup />
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Subscription Approvals</h1>
        <p className="text-muted-foreground">Review and manage subscription upgrade requests from clients.</p>
      </div>

      <Tabs value={tab} onValueChange={onTabChange}>
        <TabsList className="grid w-full grid-cols-3 max-w-lg">
          <TabsTrigger value="pending">
            <Hourglass className="mr-2 h-4 w-4" />
            New Requests
          </TabsTrigger>
          <TabsTrigger value="approved">
            <Check className="mr-2 h-4 w-4" />
            Approved
          </TabsTrigger>
          <TabsTrigger value="rejected">
            <X className="mr-2 h-4 w-4" />
            Rejected
          </TabsTrigger>
        </TabsList>
        <TabsContent value="pending">
          <PendingTab />
        </TabsContent>
        <TabsContent value="approved">
          <ApprovedTab />
        </TabsContent>
        <TabsContent value="rejected">
          <RejectedTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}
