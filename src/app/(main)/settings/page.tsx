"use client";

import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";

export default function SettingsPage() {
    const [lowCreditWarnings, setLowCreditWarnings] = useState(false);
    const [invoiceNotifications, setInvoiceNotifications] = useState(true);

    return (
        <div className="container mx-auto p-6 max-w-5xl">
            <div className="mb-6">
                <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
                <p className="text-muted-foreground mt-1 text-sm">
                    Manage account-level preferences and configurations.
                </p>
            </div>

            <Tabs defaultValue="ai" className="w-full">
                <TabsList className="mb-6 h-10 w-auto bg-muted/50 p-1">
                    <TabsTrigger value="notifications" className="px-6 py-1.5 text-sm">
                        Notification Settings
                    </TabsTrigger>
                    <TabsTrigger value="ai" className="px-6 py-1.5 text-sm">
                        AI Settings
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="notifications">
                    <div className="border rounded-xl p-6 md:p-8 bg-card text-card-foreground shadow-sm">
                        <div className="mb-6">
                            <h2 className="text-xl font-semibold tracking-tight">Notification Settings</h2>
                            <p className="text-sm text-muted-foreground mt-1">
                                Manage how you receive alerts about your account.
                            </p>
                        </div>

                        <div className="space-y-4">
                            <div className="flex items-center justify-between border rounded-lg p-5 bg-card">
                                <div className="space-y-1 pr-6">
                                    <h3 className="font-medium text-base">Low Credit Warnings</h3>
                                    <p className="text-sm text-muted-foreground">
                                        Receive an email when your AI credits are running low.
                                    </p>
                                </div>
                                <Switch
                                    checked={lowCreditWarnings}
                                    onCheckedChange={setLowCreditWarnings}
                                />
                            </div>

                            <div className="flex items-center justify-between border rounded-lg p-5 bg-card">
                                <div className="space-y-1 pr-6">
                                    <h3 className="font-medium text-base">Invoice Notifications</h3>
                                    <p className="text-sm text-muted-foreground">
                                        Receive an email when a new invoice is generated.
                                    </p>
                                </div>
                                <Switch
                                    checked={invoiceNotifications}
                                    onCheckedChange={setInvoiceNotifications}
                                />
                            </div>
                        </div>

                        <div className="pt-6 mt-2">
                            <Button className="font-medium bg-primary text-primary-foreground">
                                Save Preferences
                            </Button>
                        </div>
                    </div>
                </TabsContent>

                <TabsContent value="ai">
                    <div className="border rounded-xl p-6 md:p-8 bg-card text-card-foreground shadow-sm">
                        <div className="mb-8">
                            <h2 className="text-lg font-semibold tracking-tight">AI Model Settings</h2>
                            <p className="text-sm text-muted-foreground mt-1">
                                Configure which AI model will be used for content generation.
                            </p>
                        </div>

                        <div className="space-y-6">
                            <div className="space-y-2">
                                <Label className="text-sm font-semibold">AI Tool</Label>
                                <Select defaultValue="openai" disabled>
                                    <SelectTrigger className="w-full">
                                        <SelectValue placeholder="Select AI Tool" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="openai">OpenAI</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label className="text-sm font-semibold">API Key</Label>
                                <Input placeholder="sk-..." type="password" />
                            </div>

                            <div className="space-y-2 pt-1">
                                <Label className="text-sm font-semibold">
                                    AI Course Generation & Text Enhancement
                                </Label>
                                <Select defaultValue="gpt-4.1">
                                    <SelectTrigger className="w-full">
                                        <SelectValue placeholder="Select a model" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="gpt-4.1">GPT-4.1 (Recommended for long-form content)</SelectItem>
                                        <SelectItem value="gpt-4o">GPT-4o</SelectItem>
                                        <SelectItem value="gpt-3.5-turbo">GPT-3.5 Turbo</SelectItem>
                                    </SelectContent>
                                </Select>
                                <p className="text-xs text-muted-foreground mt-2">
                                    Best for long content and high-quality outputs.
                                </p>
                            </div>

                            <div className="space-y-2 pt-1">
                                <Label className="text-sm font-semibold">
                                    AI Image Generation
                                </Label>
                                <Select defaultValue="dall-e-3">
                                    <SelectTrigger className="w-full">
                                        <SelectValue placeholder="Select a model" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="dall-e-3">DALL-E 3 (Image generation)</SelectItem>
                                        <SelectItem value="dall-e-2">DALL-E 2</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="pt-6">
                                <Button className="font-medium bg-primary text-primary-foreground">Save AI Settings</Button>
                            </div>
                        </div>
                    </div>
                </TabsContent>
            </Tabs>
        </div>
    );
}
