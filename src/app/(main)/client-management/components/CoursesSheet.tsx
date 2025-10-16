"use client";

import { Tenant, User, Course } from '@/types/course';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

type ClientWithDetails = Tenant & { users: User[]; courses: Course[] };

type Props = {
    open: boolean;
    client?: ClientWithDetails;
    onOpenChange: (open: boolean) => void;
};

export default function CoursesSheet({ open, client, onOpenChange }: Props) {
    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent className="sm:max-w-xl overflow-y-auto">
                <SheetHeader>
                    <SheetTitle>Courses for "{client?.name}"</SheetTitle>
                    <SheetDescription>A list of all courses created by this client.</SheetDescription>
                </SheetHeader>
                <div className="py-6">
                    <div className="space-y-4">
                        {client?.courses.map(course => (
                            <Card key={course.id}>
                                <CardHeader>
                                    <CardTitle className="text-lg">{course.title}</CardTitle>
                                    <CardDescription>{course.description}</CardDescription>
                                </CardHeader>
                            </Card>
                        ))}
                        {client?.courses.length === 0 && (
                            <p className="text-center text-muted-foreground py-8">No courses found for this client.</p>
                        )}
                    </div>
                </div>
            </SheetContent>
        </Sheet>
    );
}


