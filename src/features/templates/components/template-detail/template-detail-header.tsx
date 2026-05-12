'use client';

import Image from "next/image";
import { Card, CardHeader, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Eye, Globe } from "lucide-react";
import Link from "next/link";

interface TemplateDetailHeaderProps {
    template: {
        id: string;
        name: string;
        description?: string;
        language?: string;
    };
    languageDisplayName?: string;
}

export default function TemplateDetailHeader({ template, languageDisplayName }: TemplateDetailHeaderProps) {
    return (
        <Card className="mb-8">
            <CardHeader>
                <div className="flex flex-col gap-4">
                    <div className="flex flex-wrap lg:flex-nowrap xl:flex-nowrap flex-row items-start justify-between gap-4">
                        <div className="flex flex-wrap lg:flex-nowrap xl:flex-nowrap items-start gap-4">
                            <div className="space-y-2">
                                <div className="text-3xl course-title">
                                    {template.name}
                                </div>
                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                    {languageDisplayName && (
                                        <div className="flex items-center gap-1">
                                            <Globe className="h-4 w-4" />
                                            {languageDisplayName}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                            <Button
                                variant="outline"
                                className="bg-[#f8fafc] border-[#3b82f6] text-[#0f172a] hover:bg-[#3b82f6] hover:text-white transition-all duration-200"
                                asChild
                            >
                                <Link href={`/templates/preview/course/${template.id}`} target="_blank" rel="noopener noreferrer">
                                    <Eye className="mr-2 h-4 w-4" />
                                    Preview Template
                                </Link>
                            </Button>
                        </div>
                    </div>
                    {template.description && (
                        <CardDescription className="text-sm text-muted-foreground flex items-center gap-4">
                            {template.description}
                        </CardDescription>
                    )}
                </div>
            </CardHeader>
        </Card>
    );
}
