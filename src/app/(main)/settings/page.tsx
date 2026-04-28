"use client";

import { useState, useEffect } from "react";
import { useAiProviders, useAiModels, useWorkspaceAiConfig, useSaveWorkspaceAiConfig } from "@/features/ai/api/use-ai-config";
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

    const [aiSource, setAiSource] = useState<string>("usePlatformAIKey");
    const [selectedTextProvider, setSelectedTextProvider] = useState<string>("");
    const [selectedImageProvider, setSelectedImageProvider] = useState<string>("");
    const [textApiKey, setTextApiKey] = useState<string>("");
    const [imageApiKey, setImageApiKey] = useState<string>("");
    const [showTextApiKey, setShowTextApiKey] = useState(false);
    const [showImageApiKey, setShowImageApiKey] = useState(false);
    const [selectedTextModel, setSelectedTextModel] = useState<string>("");
    const [selectedImageModel, setSelectedImageModel] = useState<string>("");
    const [errors, setErrors] = useState<Record<string, string>>({});

    const { data: aiConfig, isLoading: isLoadingConfig } = useWorkspaceAiConfig(workspaceId);
    const { mutateAsync: saveConfig, isPending: isSaving } = useSaveWorkspaceAiConfig();

    const { data: providers, isLoading: isLoadingProviders } = useAiProviders();

    // Auto-select the first provider for both dropdowns when providers load
    useEffect(() => {
        if (providers && providers.length > 0) {
            if (!selectedTextProvider) setSelectedTextProvider(providers[0].code);
            if (!selectedImageProvider) setSelectedImageProvider(providers[0].code);
        }
    }, [providers, selectedTextProvider, selectedImageProvider]);

    // Populate state from config when it loads
    useEffect(() => {
        if (aiConfig && Object.keys(aiConfig).length > 0) {
            const entries = Object.entries(aiConfig) as [string, any][];
            const [providerCode, configDetails] = entries[0];

            setAiSource(configDetails.source || "usePlatformAIKey");
            if (configDetails.source === "useCustomKey") {
                let textProvider = "";
                let imageProvider = "";
                let textModel = "";
                let imageModel = "";
                let tKey = "";
                let iKey = "";

                for (const [code, details] of entries) {
                    if (!textModel && details?.models?.TEXT) {
                        textProvider = code;
                        textModel = details.models.TEXT;
                        tKey = decryptApiKey(details.openAIKey || "");
                    }
                    if (!imageModel && details?.models?.IMAGE) {
                        imageProvider = code;
                        imageModel = details.models.IMAGE;
                        iKey = decryptApiKey(details.openAIKey || "");
                    }
                }

                if (textProvider) setSelectedTextProvider(textProvider);
                if (imageProvider) setSelectedImageProvider(imageProvider);
                setTextApiKey(tKey);
                setImageApiKey(iKey);
                if (textModel) setSelectedTextModel(textModel);
                if (imageModel) setSelectedImageModel(imageModel);
            }
        } else {
            setAiSource("usePlatformAIKey");
        }
    }, [aiConfig]);

    const { data: textModelsData, isLoading: isLoadingTextModels } = useAiModels(selectedTextProvider);
    const { data: imageModelsData, isLoading: isLoadingImageModels } = useAiModels(selectedImageProvider);

    const textModels = textModelsData?.TEXT || [];
    const imageModels = imageModelsData?.IMAGE || [];

    const selectedTextProviderData = providers?.find(p => p.code === selectedTextProvider);
    const selectedImageProviderData = providers?.find(p => p.code === selectedImageProvider);

    const selectedTextModelData = textModels.find(m => m.id === selectedTextModel);
    const selectedImageModelData = imageModels.find(m => m.id === selectedImageModel);

    const handleSaveAiSettings = () => {
        const newErrors: Record<string, string> = {};

        if (aiSource === "useCustomKey") {
            if (!selectedTextProvider) newErrors.textProvider = "Text provider is required";
            if (!selectedImageProvider) newErrors.imageProvider = "Image provider is required";
            if (!textApiKey) newErrors.textApiKey = "Text API Key is required";
            if (!imageApiKey) newErrors.imageApiKey = "Image API Key is required";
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

        const encryptedTextKey = encryptApiKey(textApiKey);
        const encryptedImageKey = encryptApiKey(imageApiKey);
        const source = aiSource as "usePlatformAIKey" | "useCustomKey";

        const modelsPayload: { ai_TYPE: "TEXT" | "IMAGE"; provider_code: string; api_key: string; model_id: string }[] = [];

        if (selectedTextModel) {
            modelsPayload.push({
                ai_TYPE: "TEXT",
                provider_code: selectedTextProvider,
                api_key: encryptedTextKey,
                model_id: selectedTextModel
            });
        }

        if (selectedImageModel) {
            modelsPayload.push({
                ai_TYPE: "IMAGE",
                provider_code: selectedImageProvider,
                api_key: encryptedImageKey,
                model_id: selectedImageModel
            });
        }

        const payload = {
            workspaceId,
            source,
            models: modelsPayload,
        };

        const runSave = async () => {
            try {
                const res = await saveConfig(payload);

                if (!res || res.success === false) {
                    toast({ title: "Error", description: "Failed to save AI Settings.", variant: "destructive" });
                    return;
                }
                toast({ title: "Success", description: "AI Settings saved successfully." });
            } catch (error: any) {
                toast({ title: "Error", description: error?.message || "Failed to save AI Settings.", variant: "destructive" });
            }
        };

        void runSave();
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
                        <div className="mb-6">
                            <h2 className="text-lg font-semibold tracking-tight">AI model settings</h2>
                            <p className="text-sm text-muted-foreground mt-1">
                                Choose which AI model will be used to generate course content and images.
                            </p>
                        </div>

                        <div className="space-y-6">
                            <div className="space-y-3 border-b-2 pb-5">
                                <div className="text-sm font-semibold">AI model source</div>
                                <RadioGroup
                                    value={aiSource}
                                    onValueChange={(val) => {
                                        setAiSource(val);
                                        setErrors({});
                                    }}
                                    className="grid grid-cols-1 gap-3 md:grid-cols-2"
                                >
                                    <Label
                                        htmlFor="platform"
                                        className={`flex cursor-pointer items-start gap-3 rounded-md border p-4 ${aiSource === "usePlatformAIKey" ? "border-primary bg-primary/5" : "border-border"}`}
                                    >
                                        <RadioGroupItem value="usePlatformAIKey" id="platform" aria-label="Use Platform AI Model (Credits apply)" />
                                        <div className="space-y-0.5">
                                            <div className="text-sm font-medium">Use platform AI model</div>
                                            <p className="text-xs text-muted-foreground">(credits apply)</p>
                                        </div>
                                    </Label>
                                    <Label
                                        htmlFor="own"
                                        className={`flex cursor-pointer items-start gap-3 rounded-md border p-4 ${aiSource === "useCustomKey" ? "border-primary bg-primary/5" : "border-border"}`}
                                    >
                                        <RadioGroupItem value="useCustomKey" id="own" aria-label="Use My Own OpenAI Model (External billing)" />
                                        <div className="space-y-0.5">
                                            <div className="text-sm font-medium">Use my own OpenAI model</div>
                                            <p className="text-xs text-muted-foreground">(external billing)</p>
                                        </div>
                                    </Label>
                                </RadioGroup>
                            </div>

                            {aiSource === "useCustomKey" && (
                                <>
                                    <div className="grid md:grid-cols-2 gap-6 items-start">
                                        <div className="space-y-4">
                                            <h3 className="text-base font-semibold">AI Course Generation &amp; Text Enhancement</h3>
                                            <div className="space-y-2">
                                                <Label htmlFor="text-provider" className="text-sm font-medium">
                                                    Provider <span className="text-destructive">*</span>
                                                </Label>
                                                <Select
                                                    value={selectedTextProvider}
                                                    onValueChange={(val) => {
                                                        setSelectedTextProvider(val);
                                                        setSelectedTextModel("");
                                                        setTextApiKey("");
                                                        setErrors(prev => ({ ...prev, textProvider: "", textApiKey: "" }));
                                                    }}
                                                    disabled={isLoadingProviders || !providers?.length}
                                                >
                                                    <SelectTrigger className="w-full" id="text-provider">
                                                        <SelectValue placeholder={isLoadingProviders ? "Loading providers..." : "Select provider"} />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {providers?.map((provider) => (
                                                            <SelectItem key={provider.id} value={provider.code}>
                                                                {provider.displayName}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                                {errors.textProvider && <p className="text-sm text-destructive">{errors.textProvider}</p>}
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="api-key" className="text-sm font-medium">
                                                    {selectedTextProviderData?.displayName || "Provider"} API Key <span className="text-destructive">*</span>
                                                </Label>
                                                <div className="relative">
                                                    <Input
                                                        id="api-key"
                                                        placeholder="Enter your API key"
                                                        type={showTextApiKey ? "text" : "password"}
                                                        value={textApiKey}
                                                        onChange={(e) => {
                                                            setTextApiKey(e.target.value);
                                                            setErrors(prev => ({ ...prev, textApiKey: "" }));
                                                        }}
                                                        className="pr-10"
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() => setShowTextApiKey(!showTextApiKey)}
                                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                                    >
                                                        {showTextApiKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                                    </button>
                                                </div>
                                                {errors.textApiKey && <p className="text-sm text-destructive">{errors.textApiKey}</p>}
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="text-model" className="text-sm font-medium">
                                                    Model <span className="text-destructive">*</span>
                                                </Label>
                                                <Select
                                                    value={selectedTextModel}
                                                    onValueChange={(val) => {
                                                        setSelectedTextModel(val);
                                                        setErrors(prev => ({ ...prev, textModel: "" }));
                                                    }}
                                                    disabled={isLoadingTextModels || !textModels.length || !selectedTextProvider}
                                                >
                                                    <SelectTrigger className="w-full" id="text-model">
                                                        <SelectValue placeholder={isLoadingTextModels ? "Loading models..." : "Select a model"} />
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
                                                {selectedTextModelData?.description && (
                                                    <p className="text-xs text-muted-foreground">
                                                        {selectedTextModelData.description}
                                                    </p>
                                                )}
                                            </div>
                                        </div>

                                        <div className="space-y-4">
                                            <h3 className="text-base font-semibold">AI Image Generation</h3>
                                            <div className="space-y-2">
                                                <Label htmlFor="image-provider" className="text-sm font-medium">
                                                    Provider <span className="text-destructive">*</span>
                                                </Label>
                                                <Select
                                                    value={selectedImageProvider}
                                                    onValueChange={(val) => {
                                                        setSelectedImageProvider(val);
                                                        setSelectedImageModel("");
                                                        setImageApiKey("");
                                                        setErrors(prev => ({ ...prev, imageProvider: "", imageApiKey: "" }));
                                                    }}
                                                    disabled={isLoadingProviders || !providers?.length}
                                                >
                                                    <SelectTrigger className="w-full" id="image-provider">
                                                        <SelectValue placeholder={isLoadingProviders ? "Loading providers..." : "Select provider"} />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {providers?.map((provider) => (
                                                            <SelectItem key={provider.id} value={provider.code}>
                                                                {provider.displayName}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                                {errors.imageProvider && <p className="text-sm text-destructive">{errors.imageProvider}</p>}
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="image-api-key" className="text-sm font-medium">
                                                    {selectedImageProviderData?.displayName || "Provider"} API Key <span className="text-destructive">*</span>
                                                </Label>
                                                <div className="relative">
                                                    <Input
                                                        id="image-api-key"
                                                        placeholder="Enter your API key"
                                                        type={showImageApiKey ? "text" : "password"}
                                                        value={imageApiKey}
                                                        onChange={(e) => {
                                                            setImageApiKey(e.target.value);
                                                            setErrors(prev => ({ ...prev, imageApiKey: "" }));
                                                        }}
                                                        className="pr-10"
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() => setShowImageApiKey(!showImageApiKey)}
                                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                                    >
                                                        {showImageApiKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                                    </button>
                                                </div>
                                                {errors.imageApiKey && <p className="text-sm text-destructive">{errors.imageApiKey}</p>}
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="image-model" className="text-sm font-medium">
                                                    Model <span className="text-destructive">*</span>
                                                </Label>
                                                <Select
                                                    value={selectedImageModel}
                                                    onValueChange={(val) => {
                                                        setSelectedImageModel(val);
                                                        setErrors(prev => ({ ...prev, imageModel: "" }));
                                                    }}
                                                    disabled={isLoadingImageModels || !imageModels.length || !selectedImageProvider}
                                                >
                                                    <SelectTrigger className="w-full" id="image-model">
                                                        <SelectValue placeholder={isLoadingImageModels ? "Loading models..." : "Select a model"} />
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
                                                {selectedImageModelData?.description && (
                                                    <p className="text-xs text-muted-foreground">
                                                        {selectedImageModelData.description}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                    <Alert className="bg-transparent border shadow-none">
                                        <Info className="h-4 w-4" />
                                        <AlertTitle>External Billing</AlertTitle>
                                        <AlertDescription>
                                            When using your own provider account, usage will be billed directly by that provider. Platform credits will not be used for generation.
                                        </AlertDescription>
                                    </Alert>
                                </>
                            )}

                            {aiSource === "usePlatformAIKey" && (
                                <Alert className="bg-transparent">
                                    <Info className="h-4 w-4" />
                                    <AlertTitle>Platform Billing</AlertTitle>
                                    <AlertDescription>
                                        AI credits from your workspace will be used for both text and image generation.
                                    </AlertDescription>
                                </Alert>
                            )}

                            <div className="pt-2">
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
