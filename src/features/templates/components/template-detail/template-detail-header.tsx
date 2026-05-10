'use client';

import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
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
            <CardHeader className="flex flex-wrap lg:flex-nowrap xl:flex-nowrap flex-row items-start justify-between">
                <div className="flex flex-wrap pb-3 lg:flex-nowrap xl:flex-nowrap items-start gap-4">
                    <div>
                        <CardTitle className="text-3xl">
                            {template.name}
                        </CardTitle>
                        <CardDescription className="flex items-center gap-4 mt-1">
                            <span>{template.description}</span>
                            {languageDisplayName && (
                                <div className="flex items-center gap-1 text-xs text-muted-foreground border-l pl-4">
                                    <Globe className="h-4 w-4" />
                                    {languageDisplayName}
                                </div>
                            )}
                        </CardDescription>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <Button variant="outline" asChild>
                        <Link href={`/templates/preview/course/${template.id}`} target="_blank" rel="noopener noreferrer">
                            <Eye className="mr-2 h-4 w-4" />
                            Preview Template
                        </Link>
                    </Button>
                </div>
            </CardHeader>
        </Card>
    );
}
