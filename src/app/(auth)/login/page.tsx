"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import MainLogo from "@/assets/images/main_logo.jpg";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!username || !password) {
      alert("Please enter both username and password.");
      return;
    }

    // TODO: Replace with API call
    window.location.href = "/landingpage";
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#3F51B5] bg-[url('/images/login-page-bg.png')] bg-no-repeat bg-top py-8">
      <div className="w-full max-w-md">
        <Card className="shadow-sm">
          <CardHeader>
            <div className="flex justify-center mb-4">
              <Image
                src={MainLogo}
                alt="SimpliCreate Logo"
                width={180}
                height={60}
              />
            </div>
            <CardTitle className="text-center text-2xl">Welcome!</CardTitle>
            <p className="text-center text-muted-foreground">
              Sign in to continue
            </p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="username">Username</Label>
                <Input
                  id="username"
                  type="text"
                  placeholder="Enter username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>
              <div>
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Enter password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              <Button type="submit" className="w-full">
                Log In
              </Button>
            </form>

            <div className="text-center mt-4">
              <Link href="#" className="text-sm underline">
                Trouble logging in?
              </Link>
            </div>

            <div className="text-center mt-6 text-sm text-muted-foreground">
              Don&apos;t have an account?{" "}
              <Link href="#" className="underline">
                Contact Us
              </Link>
            </div>
            <div className="text-center mt-3">
              <Link href="/register" className="px-2">
                <strong>Register</strong>
              </Link>
              to create an account.
            </div>
          </CardContent>
        </Card>

        <div className="text-center mt-6 text-white">
          <p className="mb-1">Empowering People to Succeed through Learning</p>
          <p className="text-sm">
            © Copyright 2024 SimpliCreate |
            <Link href="#" className="ml-1 underline">
              Privacy Policy
            </Link>{" "}
            |{" "}
            <Link href="/contact" className="underline">
              Contact Us
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
