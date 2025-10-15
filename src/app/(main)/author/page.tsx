
import Image from 'next/image';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Lightbulb, Zap, Package } from 'lucide-react';
import SessionCleanup from '@/components/SessionCleanup';

export default function AuthorDashboard() {
  return (
    <div className="container-fluid mx-auto p-4 md:p-8">
      <SessionCleanup />
      <div className="flex flex-col items-center text-center">
        <div className="relative w-full max-w-4xl aspect-[2/1] mb-8">
          <Image
            src="https://picsum.photos/seed/welcome/1200/600"
            alt="An inspiring image about learning and creation"
            data-ai-hint="education learning"
            fill
            className="rounded-lg object-cover shadow-lg"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent rounded-lg"></div>
        </div>
        <h1 className="text-3xl font-bold">
          Author Dashboard
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
          The smart way to build engaging, interactive courses. Start creating, or explore what you can do.
        </p>
      </div>

      <div className="mt-16 grid gap-8 md:grid-cols-3">
        <Card className="transform transition-transform duration-300 hover:scale-105 hover:shadow-xl">
          <CardHeader className="flex-row items-center gap-4">
            <div className="rounded-full bg-primary/10 p-3">
              <Lightbulb className="h-6 w-6 text-primary" />
            </div>
            <CardTitle>Create from Scratch</CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription>
              Unleash your creativity. Build a new course from the ground up using our intuitive block editor.
            </CardDescription>
          </CardContent>
        </Card>
        <Card className="transform transition-transform duration-300 hover:scale-105 hover:shadow-xl">
          <CardHeader className="flex-row items-center gap-4">
            <div className="rounded-full bg-accent/10 p-3">
              <Zap className="h-6 w-6 text-accent" />
            </div>
            <CardTitle>AI-Powered Assistant</CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription>
              Leverage AI to generate text, suggest quiz questions, and accelerate your course development.
            </CardDescription>
          </CardContent>
        </Card>
        <Card className="transform transition-transform duration-300 hover:scale-105 hover:shadow-xl">
          <CardHeader className="flex-row items-center gap-4">
            <div className="rounded-full bg-secondary-foreground/10 p-3">
              <Package className="h-6 w-6 text-secondary-foreground" />
            </div>
            <CardTitle>Export with Ease</CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription>
              Package your course into a SCORM 1.2 compliant ZIP file, ready for any Learning Management System.
            </CardDescription>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
