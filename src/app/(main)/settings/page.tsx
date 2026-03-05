"use client";

import { useState, useEffect } from "react";
import { useAiProviders, useAiModels, useWorkspaceAiConfig, useSaveWorkspaceAiConfig } from "@/hooks/use-ai-config";
import { encryptApiKey, decryptApiKey } from "@/utils/decrypt";
import { useCookie } from "@/hooks/use-cookie";
import { useToast } from "@/hooks/use-toast";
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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Info, Eye, EyeOff } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

export default function SettingsPage() {
    const { toast } = useToast();
    const [workspaceId] = useCookie<string | null>("workspaceId", null);

    const [lowCreditWarnings, setLowCreditWarnings] = useState(false);
    const [invoiceNotifications, setInvoiceNotifications] = useState(true);

    const [aiSource, setAiSource] = useState<string>("usePlatformAIKey");
    const [selectedProvider, setSelectedProvider] = useState<string>("");
    const [apiKey, setApiKey] = useState<string>("");
    const [showApiKey, setShowApiKey] = useState(false);
    const [selectedTextModel, setSelectedTextModel] = useState<string>("");
    const [selectedImageModel, setSelectedImageModel] = useState<string>("");
    const [errors, setErrors] = useState<Record<string, string>>({});

    const { data: aiConfig, isLoading: isLoadingConfig } = useWorkspaceAiConfig(workspaceId);
    const { mutate: saveConfig, isPending: isSaving } = useSaveWorkspaceAiConfig();

    const { data: providers, isLoading: isLoadingProviders } = useAiProviders();

    // Auto-select the first provider when providers load if none is selected
    useEffect(() => {
        if (providers && providers.length > 0 && !selectedProvider) {
            setSelectedProvider(providers[0].code);
        }
    }, [providers, selectedProvider]);

    // Populate state from config when it loads
    useEffect(() => {
        if (aiConfig && Object.keys(aiConfig).length > 0) {
            const providerCode = Object.keys(aiConfig)[0];
            const configDetails = aiConfig[providerCode];

            setAiSource(configDetails.source || "usePlatformAIKey");
            if (configDetails.source === "useCustomKey") {
                setSelectedProvider(providerCode || "");
                setApiKey(decryptApiKey(configDetails.openAIKey || ""));

                if (configDetails.models) {
                    if (configDetails.models.TEXT) setSelectedTextModel(configDetails.models.TEXT);
                    if (configDetails.models.IMAGE) setSelectedImageModel(configDetails.models.IMAGE);
                }
            }
        } else {
            setAiSource("usePlatformAIKey");
        }
    }, [aiConfig]);

    const { data: modelsData, isLoading: isLoadingModels } = useAiModels(selectedProvider);

    const textModels = modelsData?.TEXT || [];
    const imageModels = modelsData?.IMAGE || [];

    const handleSaveAiSettings = () => {
        const newErrors: Record<string, string> = {};

        if (aiSource === "useCustomKey") {
            if (!selectedProvider) newErrors.provider = "AI Tool is required";
            if (!apiKey) newErrors.apiKey = "API Key is required";
            if (!selectedTextModel) newErrors.textModel = "AI Course Generation model is required";
            if (!selectedImageModel) newErrors.imageModel = "AI Image Generation model is required";
        }

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        setErrors({});

        if (!workspaceId) {
            toast({ title: "Error", description: "Workspace ID is missing.", variant: "destructive" });
            return;
        }

        const modelsPayload: { ai_TYPE: "TEXT" | "IMAGE"; model_id: string }[] = [];
        if (selectedTextModel) modelsPayload.push({ ai_TYPE: "TEXT", model_id: selectedTextModel });
        if (selectedImageModel) modelsPayload.push({ ai_TYPE: "IMAGE", model_id: selectedImageModel });

        saveConfig({
            workspaceId,
            source: aiSource as "usePlatformAIKey" | "useCustomKey",
            models: modelsPayload,
            provider_code: selectedProvider,
            openAIKey: encryptApiKey(apiKey)
        }, {
            onSuccess: (res) => {
                if (res && res.success !== false) {
                    toast({ title: "Success", description: "AI Settings saved successfully." });
                } else {
                    toast({ title: "Error", description: "Failed to save AI Settings.", variant: "destructive" });
                }
            },
            onError: (error) => {
                toast({ title: "Error", description: error.message || "Failed to save AI Settings.", variant: "destructive" });
            }
        });
    };

    return (
        <div className="container m-[0_!important] p-6">
            <div className="mb-6">
                <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
                <p className="text-muted-foreground mt-1 text-sm">
                    Manage account-level preferences and configurations.
                </p>
            </div>

            <Tabs defaultValue="ai" className="w-full">
                {/* <TabsList className="mb-6 h-10 w-auto bg-muted/50 p-1">
                    <TabsTrigger value="notifications" className="px-6 py-1.5 text-sm">
                        Notification Settings
                    </TabsTrigger>
                    <TabsTrigger value="ai" className="px-6 py-1.5 text-sm">
                        AI Settings
                    </TabsTrigger>
                </TabsList> */}

                {/* <TabsContent value="notifications">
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
                                    aria-label="Toggle low credit warnings"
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
                                    aria-label="Toggle invoice notifications"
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
                </TabsContent> */}

                <TabsContent value="ai">
                    <div className="border rounded-xl p-6 md:p-8 bg-card text-card-foreground shadow-sm">
                        <div className="mb-8">
                            <h2 className="text-lg font-semibold tracking-tight">AI model settings</h2>
                            <p className="text-sm text-muted-foreground mt-1">
                                Choose which AI model will be used to generate course content and images.
                            </p>
                        </div>

                        <div className="space-y-6">
                            <div className="space-y-4 pt-2">
                                <div className="text-sm font-semibold leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 mb-2">AI model source</div>
                                <RadioGroup
                                    value={aiSource}
                                    onValueChange={(val) => {
                                        setAiSource(val);
                                        setErrors({});
                                    }}
                                    className="flex flex-col space-y-2 sm:flex-row sm:space-x-4 sm:space-y-0"
                                >
                                    <div className="flex items-center space-x-2">
                                        <RadioGroupItem value="usePlatformAIKey" id="platform" aria-label="Use Platform AI Model (Credits apply)" />
                                        <div className="flex items-center gap-1.5">
                                            <Label htmlFor="platform" className="text-sm font-normal">Use platform AI model (credits apply)</Label>
                                            <TooltipProvider delayDuration={300}>
                                                <Tooltip>
                                                    <TooltipTrigger type="button" className="cursor-help">
                                                        <Info className="h-4 w-4 text-muted-foreground" />
                                                    </TooltipTrigger>
                                                    <TooltipContent className="max-w-[300px]" side="top">
                                                        <p>Use the AI models provided by the platform. Your AI credits will be used.</p>
                                                    </TooltipContent>
                                                </Tooltip>
                                            </TooltipProvider>
                                        </div>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <RadioGroupItem value="useCustomKey" id="own" aria-label="Use My Own OpenAI Model (External billing)" />
                                        <div className="flex items-center gap-1.5">
                                            <Label htmlFor="own" className="text-sm font-normal">Use my own OpenAI model (external billing)</Label>
                                            <TooltipProvider delayDuration={300}>
                                                <Tooltip>
                                                    <TooltipTrigger type="button" className="cursor-help">
                                                        <Info className="h-4 w-4 text-muted-foreground" />
                                                    </TooltipTrigger>
                                                    <TooltipContent className="max-w-[300px]" side="top">
                                                        <p>Use your own OpenAI account by entering an API key. Charges will be billed directly to your OpenAI account.</p>
                                                    </TooltipContent>
                                                </Tooltip>
                                            </TooltipProvider>
                                        </div>
                                    </div>
                                </RadioGroup>
                            </div>

                            {aiSource === "useCustomKey" && (
                                <>
                                    <div className="grid md:grid-cols-2 gap-8">
                                        <div className="space-y-2">
                                            <Label htmlFor="ai-provider" className="text-sm font-semibold">AI tool <span className="text-destructive">*</span></Label>
                                            <Select
                                                value={selectedProvider}
                                                onValueChange={(val) => {
                                                    setSelectedProvider(val);
                                                    setErrors(prev => ({ ...prev, provider: "" }));
                                                }}
                                                disabled={isLoadingProviders || !providers?.length}
                                            >
                                                <SelectTrigger className="w-full" id="ai-provider">
                                                    <SelectValue placeholder={isLoadingProviders ? "Loading providers..." : "Select AI Tool"} />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {providers?.map((provider) => (
                                                        <SelectItem key={provider.id} value={provider.code}>
                                                            {provider.displayName}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            {errors.provider && <p className="text-sm text-destructive">{errors.provider}</p>}
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="api-key" className="text-sm font-semibold">API key <span className="text-destructive">*</span></Label>
                                            <div className="relative">
                                                <Input
                                                    id="api-key"
                                                    placeholder="Enter your OpenAI API key."
                                                    type={showApiKey ? "text" : "password"}
                                                    value={apiKey}
                                                    onChange={(e) => {
                                                        setApiKey(e.target.value);
                                                        setErrors(prev => ({ ...prev, apiKey: "" }));
                                                    }}
                                                    className="pr-10"
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => setShowApiKey(!showApiKey)}
                                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                                >
                                                    {showApiKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                                </button>
                                            </div>
                                            {errors.apiKey && <p className="text-sm text-destructive">{errors.apiKey}</p>}
                                        </div>
                                    </div>
                                    <div className="grid md:grid-cols-2 gap-8">

                                        <div className="space-y-2 pt-1">
                                            <Label htmlFor="text-model" className="text-sm font-semibold">
                                                AI course generation & text enhancement <span className="text-destructive">*</span>
                                            </Label>
                                            <Select
                                                value={selectedTextModel}
                                                onValueChange={(val) => {
                                                    setSelectedTextModel(val);
                                                    setErrors(prev => ({ ...prev, textModel: "" }));
                                                }}
                                                disabled={isLoadingModels || !textModels.length || !selectedProvider}
                                            >
                                                <SelectTrigger className="w-full" id="text-model">
                                                    <SelectValue placeholder={isLoadingModels ? "Loading models..." : "Select a model"} />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {textModels.map((model) => (
                                                        <SelectItem key={model.id} value={model.id}>
                                                            {model.modelName}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            {errors.textModel && <p className="text-sm text-destructive">{errors.textModel}</p>}
                                            {textModels.find(m => m.id === selectedTextModel)?.description && (
                                                <p className="text-xs text-muted-foreground mt-2">
                                                    {textModels.find(m => m.id === selectedTextModel)?.description}
                                                </p>
                                            )}
                                        </div>

                                        <div className="space-y-2 pt-1">
                                            <Label htmlFor="image-model" className="text-sm font-semibold">
                                                AI image generation <span className="text-destructive">*</span>
                                            </Label>
                                            <Select
                                                value={selectedImageModel}
                                                onValueChange={(val) => {
                                                    setSelectedImageModel(val);
                                                    setErrors(prev => ({ ...prev, imageModel: "" }));
                                                }}
                                                disabled={isLoadingModels || !imageModels.length || !selectedProvider}
                                            >
                                                <SelectTrigger className="w-full" id="image-model">
                                                    <SelectValue placeholder={isLoadingModels ? "Loading models..." : "Select a model"} />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {imageModels.map((model) => (
                                                        <SelectItem key={model.id} value={model.id}>
                                                            {model.modelName}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            {errors.imageModel && <p className="text-sm text-destructive">{errors.imageModel}</p>}
                                            {imageModels.find(m => m.id === selectedImageModel)?.description && (
                                                <p className="text-xs text-muted-foreground mt-2">
                                                    {imageModels.find(m => m.id === selectedImageModel)?.description}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                    <div className="pt-2">
                                        <Alert>
                                            <Info className="h-4 w-4" />
                                            <AlertTitle>External billing</AlertTitle>
                                            <AlertDescription>
                                                If you use your own OpenAI account, usage charges will be billed directly by OpenAI.
                                            </AlertDescription>
                                        </Alert>
                                    </div>
                                </>
                            )}

                            <div className="pt-6">
                                <Button
                                    onClick={handleSaveAiSettings}
                                    disabled={isSaving}
                                    className="font-medium bg-primary text-primary-foreground"
                                >
                                    {isSaving ? "Saving..." : "Save AI Settings"}
                                </Button>
                            </div>
                        </div>
                    </div>
                </TabsContent>
            </Tabs>
        </div>
    );
}
