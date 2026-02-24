"use client";

import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Info } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Switch } from "@/components/ui/switch";

export default function SettingsPage() {
    const [aiSource, setAiSource] = useState<"platform" | "external">("external");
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
                            <div className="space-y-4">
                                <Label className="text-sm font-semibold text-foreground">
                                    AI Model Source
                                </Label>
                                <RadioGroup
                                    value={aiSource}
                                    onValueChange={(value) =>
                                        setAiSource(value as "platform" | "external")
                                    }
                                    className="flex flex-col sm:flex-row gap-4 sm:gap-6"
                                >
                                    <div className="flex items-center space-x-2 cursor-pointer">
                                        <RadioGroupItem value="platform" id="platform" />
                                        <Label htmlFor="platform" className="font-normal cursor-pointer">
                                            Use Platform AI Model (Credits apply)
                                        </Label>
                                    </div>
                                    <div className="flex items-center space-x-2 cursor-pointer">
                                        <RadioGroupItem value="external" id="external" />
                                        <Label htmlFor="external" className="font-normal cursor-pointer">
                                            Use My Own OpenAI Model (External billing)
                                        </Label>
                                    </div>
                                </RadioGroup>
                            </div>

                            {aiSource === "external" && (
                                <div className="space-y-6 animate-in fade-in slide-in-from-top-2 duration-300">
                                    <div className="h-px bg-border w-full" />

                                    <div className="space-y-2">
                                        <Label className="text-sm font-semibold">OpenAI API Key</Label>
                                        <Input placeholder="sk-..." type="password" />
                                    </div>

                                    <div className="space-y-2 pt-1">
                                        <Label className="text-sm font-semibold">
                                            AI Course Generation & Text Enhancement
                                        </Label>
                                        <Select defaultValue="gpt-4o">
                                            <SelectTrigger className="w-full">
                                                <SelectValue placeholder="Select a model" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="gpt-4o">GPT-4o</SelectItem>
                                                <SelectItem value="gpt-4-turbo">GPT-4 Turbo</SelectItem>
                                                <SelectItem value="gpt-3.5-turbo">GPT-3.5 Turbo</SelectItem>
                                            </SelectContent>
                                        </Select>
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
                                                <SelectItem value="dall-e-3">DALL-E 3</SelectItem>
                                                <SelectItem value="dall-e-2">DALL-E 2</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className="pt-2">
                                        <Alert className="bg-muted/30 border">
                                            <Info className="h-4 w-4" />
                                            <AlertTitle className="text-sm font-semibold">External Billing</AlertTitle>
                                            <AlertDescription className="text-xs text-muted-foreground mt-1 leading-relaxed">
                                                When using your own OpenAI account, usage will be billed directly by OpenAI. Platform credits will not be consumed.
                                            </AlertDescription>
                                        </Alert>
                                    </div>
                                </div>
                            )}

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
