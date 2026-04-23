"use client";

import { use, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { ArrowLeft, Download, Box, Package, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import {
    Form,
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useToast } from "@/hooks/use-toast";
import { useExportCourse } from "@/features/scorm/api/use-scorm";
import { useCourseDetails } from "@/features/courses/api/use-courses";
import { ScormVersion } from "@/features/scorm/api/scorm.api";
import { cn } from "@/lib/utils";

const formSchema = z.object({
    version: z.enum(["SCORM_1.2", "SCORM_2004"]),
    packageName: z.string().min(1, "Package name is required"),
    edition: z.string().optional(),
    reporting: z.string(),
    tracking: z.enum(["completion", "quiz"]),
    completionScore: z.string().optional(),
    passingScore: z.string().optional(),
}).superRefine((data, ctx) => {
    if (data.tracking === "completion") {
        if (!data.completionScore) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: "Required",
                path: ["completionScore"],
            });
        } else {
            const val = Number(data.completionScore);
            if (isNaN(val) || val < 0 || val > 100) {
                ctx.addIssue({
                    code: z.ZodIssueCode.custom,
                    message: "0-100",
                    path: ["completionScore"],
                });
            }
        }
    }

    if (data.tracking === "quiz") {
        if (!data.passingScore) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: "Required",
                path: ["passingScore"],
            });
        } else {
            const val = Number(data.passingScore);
            if (isNaN(val) || val < 0 || val > 100) {
                ctx.addIssue({
                    code: z.ZodIssueCode.custom,
                    message: "0-100",
                    path: ["passingScore"],
                });
            }
        }
    }
});

type FormValues = z.infer<typeof formSchema>;

export default function CourseExportPage({
    params,
}: {
    params: Promise<{ courseId: string }>;
}) {
    const { courseId } = use(params);
    const router = useRouter();
    const { toast } = useToast();
    const exportCourseMutation = useExportCourse();
    const [isExporting, setIsExporting] = useState(false);

    // Default values
    const form = useForm<FormValues>({
        mode: "onChange",
        resolver: zodResolver(formSchema),
        defaultValues: {
            version: "SCORM_2004",
            packageName: "",
            edition: "3rd Edition",
            reporting: "completed-incomplete",
            tracking: "completion",
            completionScore: "100",
            passingScore: "80",
        },
    });

    const { data: courseDetails } = useCourseDetails(courseId);

    useEffect(() => {
        if (courseDetails?.title) {
            form.setValue("packageName", courseDetails.title);
        }
    }, [courseDetails, form]);

    const hasQuiz = courseDetails?.modules?.some((m: any) =>
        m.lessons?.some((l: any) =>
            l.blocks?.some((b: any) => b.type === 'QUIZ')
        )
    ) ?? false;

    // Trigger validation for scores when tracking changes to clear irrelevant errors
    const tracking = form.watch("tracking");
    useEffect(() => {
        form.trigger(["completionScore", "passingScore"]);
    }, [tracking, form]);

    useEffect(() => {
        // Fix for WAVE accessibility checker: Add aria-labels to visually hidden native inputs created by Radix UI
        const hideAria = () => {
            const hiddenElements = document.querySelectorAll('input[aria-hidden="true"], select[aria-hidden="true"]');
            hiddenElements.forEach((el) => {
                if (!el.getAttribute("aria-label")) {
                    el.setAttribute("aria-label", "Hidden system input");
                }
            });
        };
        // Run immediately and also set up an observer for dynamic Radix components
        hideAria();
        const observer = new MutationObserver(hideAria);
        observer.observe(document.body, { childList: true, subtree: true });

        return () => observer.disconnect();
    }, []);

    const onSubmit = async (data: FormValues) => {
        setIsExporting(true);
        try {
            toast({
                title: "SCORM generating ...",
                description: `Preparing ${data.version === "SCORM_1.2" ? "SCORM 1.2" : "SCORM 2004"
                    } package.`,
            });

            // Mapping form data to API payload structure
            const payload = {
                courseId,
                exportType: data.version as ScormVersion,
                ...(data.version !== "SCORM_1.2" && { scorm2004Edition: data.edition?.replace(" Edition", "") }),
                reporting: data.reporting.replace("-", "_"),
                trackingType: data.tracking === "completion" ? "COURSE_COMPLETION" : "QUIZ_RESULT",
                packageName: data.packageName,
                ...(data.tracking === "completion"
                    ? { completionThreshold: Number(data.completionScore) }
                    : { passingScore: Number(data.passingScore) }
                ),
            };

            const blob = await exportCourseMutation.mutateAsync({
                courseId,
                options: payload,
            });

            const url = window.URL.createObjectURL(blob);
            const a = document.createElement("a");
            const filename = `${data.packageName}.zip`;
            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            a.remove();
            window.URL.revokeObjectURL(url);

            toast({
                title: "Export Ready",
                description: "Your SCORM package has been downloaded successfully.",
            });
        } catch (error: any) {
            toast({
                variant: "destructive",
                title: "Export Failed",
                description: error?.message || "Unable to export course.",
            });
        } finally {
            setIsExporting(false);
        }
    }

    const selectedVersion = form.watch("version");

    return (
        <div className="p-6">
            <div className="flex flex-col items-start gap-4 mb-8">
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => router.back()}

                >
                    <ArrowLeft className="h-6 w-6" /> Back to Course
                </Button>
                <div>
                    <h1 className="text-2xl font-bold">Export Course</h1>
                    <p className="text-md mt-1">
                        Export "{courseDetails?.title}" into your desired format.
                    </p>
                </div>

            </div>

            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
                        {/* Left Column: Export Type Selection */}
                        <div className="md:col-span-4 space-y-6">
                            <h2 className="text-xl font-semibold mb-4">Export Type</h2>
                            <FormField
                                control={form.control}
                                name="version"
                                render={({ field }) => (
                                    <FormItem className="space-y-3">
                                        <FormControl>
                                            <RadioGroup
                                                onValueChange={field.onChange}
                                                defaultValue={field.value}
                                                className="flex flex-col gap-4"
                                                aria-label="Export Type Selection"
                                            >
                                                <FormItem>
                                                    <Label htmlFor="scorm-12" className="cursor-pointer font-normal block relative">
                                                        <Card
                                                            className={cn(
                                                                "cursor-pointer transition-all hover:border-primary border",
                                                                field.value === "SCORM_1.2"
                                                                    ? "border-2 border-primary ring-2 ring-primary/20"
                                                                    : "border-border"
                                                            )}
                                                        >
                                                            <CardContent className="flex items-center gap-4 p-4">
                                                                <FormControl>
                                                                    <RadioGroupItem
                                                                        id="scorm-12"
                                                                        value="SCORM_1.2"
                                                                        aria-label="SCORM 1.2"
                                                                    />
                                                                </FormControl>
                                                                <Box className={cn("w-8 h-8", field.value === "SCORM_1.2" ? "text-primary" : "text-black")} />
                                                                <div>
                                                                    <span className="font-semibold  text-black" style={{ fontSize: "16px" }}>
                                                                        SCORM 1.2
                                                                    </span>
                                                                    <p className="text-sm text-muted-foreground mt-1">
                                                                        Package for older Learning Management Systems.
                                                                    </p>
                                                                </div>
                                                            </CardContent>
                                                        </Card>
                                                    </Label>
                                                </FormItem>

                                                <FormItem>
                                                    <Label htmlFor="scorm-2004" className="cursor-pointer font-normal block relative">
                                                        <Card
                                                            className={cn(
                                                                "cursor-pointer transition-all hover:border-primary border",
                                                                field.value === "SCORM_2004"
                                                                    ? "border-2 border-primary ring-2 ring-primary/20"
                                                                    : "border-border"
                                                            )}
                                                        >
                                                            <CardContent className="flex items-center gap-4 p-4 ">
                                                                <FormControl>
                                                                    <RadioGroupItem
                                                                        id="scorm-2004"
                                                                        value="SCORM_2004"
                                                                        aria-label="SCORM 2004"
                                                                    />
                                                                </FormControl>
                                                                <Package className={cn("w-8 h-8", field.value === "SCORM_2004" ? "text-primary" : "text-black")} />
                                                                <div>
                                                                    <span className="font-semibold text-black" style={{ fontSize: "16px" }}>
                                                                        SCORM 2004
                                                                    </span>
                                                                    <p className="text-sm text-muted-foreground mt-1">
                                                                        The latest standard for most modern LMS.
                                                                    </p>
                                                                </div>
                                                            </CardContent>
                                                        </Card>
                                                    </Label>
                                                </FormItem>
                                            </RadioGroup>
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>

                        {/* Right Column: Configuration Options */}
                        <div className="md:col-span-8">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Configuration Options</CardTitle>
                                    <CardDescription>
                                        Adjust the settings for your selected export format.
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-6">

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <Label htmlFor="scorm-version" className="required text-black">SCORM Version</Label>
                                            <Input
                                                id="scorm-version"
                                                disabled
                                                value={
                                                    selectedVersion === "SCORM_1.2" ? "1.2" : "2004"
                                                }
                                                aria-label="SCORM Version"
                                                className="bg-muted"
                                            />
                                        </div>
                                        <FormField
                                            control={form.control}
                                            name="packageName"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel className="required text-black">Package Name</FormLabel>
                                                    <FormControl>
                                                        <Input className="text-black" placeholder="Enter Package Name" {...field} />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    </div>


                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        {selectedVersion === "SCORM_2004" && (
                                            <FormField
                                                control={form.control}
                                                name="edition"
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel className="required text-black">Edition</FormLabel>
                                                        <Select
                                                            onValueChange={field.onChange}
                                                            defaultValue={field.value}
                                                            aria-label="Edition"
                                                        >
                                                            <FormControl>
                                                                <SelectTrigger aria-label="Edition" className="text-black">
                                                                    <SelectValue placeholder="Select edition" />
                                                                </SelectTrigger>
                                                            </FormControl>
                                                            <SelectContent>
                                                                <SelectItem value="3rd Edition">3rd Edition</SelectItem>
                                                                <SelectItem value="4th Edition">4th Edition</SelectItem>
                                                            </SelectContent>
                                                        </Select>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                        )}


                                        <FormField
                                            control={form.control}
                                            name="reporting"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel className="required text-black">Reporting</FormLabel>
                                                    <Select
                                                        onValueChange={field.onChange}
                                                        defaultValue={field.value}
                                                        aria-label="Reporting status"
                                                    >
                                                        <FormControl>
                                                            <SelectTrigger aria-label="Reporting status" className="text-black">
                                                                <SelectValue placeholder="Select reporting status" />
                                                            </SelectTrigger>
                                                        </FormControl>
                                                        <SelectContent>
                                                            <SelectItem value="passed-incomplete">Passed/Incomplete</SelectItem>
                                                            {/* <SelectItem value="passes-failed">Passed/Failed</SelectItem> */}
                                                            <SelectItem value="completed-incomplete">Completed/Incomplete</SelectItem>
                                                            {/* <SelectItem value="completed-failed">Completed/Failed</SelectItem> */}
                                                        </SelectContent>
                                                    </Select>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                    </div>


                                    <FormField
                                        control={form.control}
                                        name="tracking"
                                        render={({ field }) => (
                                            <FormItem className="space-y-3">
                                                <div className="text-sm font-medium leading-none text-black">Tracking</div>
                                                <FormControl>
                                                    <RadioGroup
                                                        onValueChange={field.onChange}
                                                        defaultValue={field.value}
                                                        className="flex flex-col space-y-1"
                                                        aria-label="Tracking method"
                                                    >
                                                        <FormItem className="flex items-start space-x-3 space-y-0">
                                                            <FormControl>
                                                                <RadioGroupItem id="tracking-completion" value="completion" aria-label="Course completion" className="mt-2" />
                                                            </FormControl>
                                                            <Label htmlFor="tracking-completion" className="font-normal flex-1 flex items-start gap-2 text-black">
                                                                <span className="mt-1.5">Track using course completion</span>
                                                                <div className="flex flex-col">
                                                                    <div className="flex items-center gap-2">
                                                                        <FormField
                                                                            control={form.control}
                                                                            name="completionScore"
                                                                            render={({ field: scoreField }) => (
                                                                                <Input
                                                                                    {...scoreField}
                                                                                    aria-label="Completion score percentage"
                                                                                    className="w-16 h-8 text-start"
                                                                                    disabled={field.value !== 'completion'}
                                                                                    onInput={(e) => {
                                                                                        const input = e.target as HTMLInputElement;
                                                                                        let val = input.value.replace(/\D/g, "");
                                                                                        if (Number(val) > 100) val = "100";
                                                                                        input.value = val;
                                                                                    }}
                                                                                />
                                                                            )}
                                                                        />
                                                                        %
                                                                    </div>
                                                                    {form.formState.errors.completionScore && (
                                                                        <span className="text-sm font-medium text-destructive">
                                                                            {form.formState.errors.completionScore.message}
                                                                        </span>
                                                                    )}
                                                                </div>
                                                            </Label>
                                                        </FormItem>
                                                        <FormItem className="flex items-start space-x-3 space-y-0">
                                                            <FormControl>
                                                                <RadioGroupItem id="tracking-quiz" value="quiz" aria-label="Quiz result" disabled={!hasQuiz} className="mt-2" />
                                                            </FormControl>
                                                            <Label htmlFor="tracking-quiz" className={cn("font-normal flex-1 flex items-start gap-2 text-black", !hasQuiz && "text-muted-foreground")}>
                                                                <span className="mt-1.5">Track using quiz result</span>
                                                                <div className="flex flex-col">
                                                                    <div className="flex items-center gap-2">
                                                                        <FormField
                                                                            control={form.control}
                                                                            name="passingScore"
                                                                            render={({ field: scoreField }) => (
                                                                                <Input
                                                                                    {...scoreField}
                                                                                    aria-label="Passing score percentage"
                                                                                    className="w-16 h-8 text-start"
                                                                                    disabled={field.value !== 'quiz'}
                                                                                    maxLength={3}
                                                                                    onInput={(e) => {
                                                                                        const input = e.target as HTMLInputElement;
                                                                                        let val = input.value.replace(/\D/g, "");
                                                                                        if (Number(val) > 100) val = "100";
                                                                                        input.value = val;
                                                                                    }}
                                                                                />
                                                                            )}
                                                                        />
                                                                        %
                                                                        {!hasQuiz && <span className="text-xs text-muted-foreground ml-2">(Course has no quizzes)</span>}
                                                                    </div>
                                                                    {form.formState.errors.passingScore && (
                                                                        <span className="text-sm font-medium text-destructive">
                                                                            {form.formState.errors.passingScore.message}
                                                                        </span>
                                                                    )}
                                                                </div>
                                                            </Label>
                                                        </FormItem>
                                                    </RadioGroup>
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />

                                </CardContent>
                                <CardFooter className="flex gap-2 border-t p-6">

                                    <Button type="submit" disabled={isExporting}>
                                        {isExporting ? (
                                            <>
                                                <Download className="mr-2 h-4 w-4 animate-bounce" /> Exporting ...
                                            </>
                                        ) : (
                                            <>
                                                <Download className="mr-2 h-4 w-4" /> Start Export
                                            </>
                                        )}
                                    </Button>
                                    <Button type="button" variant="outline" onClick={() => router.back()}>
                                        Cancel
                                    </Button>
                                </CardFooter>
                            </Card>
                        </div>
                    </div>

                </form>
            </Form>
        </div>
    );
}
