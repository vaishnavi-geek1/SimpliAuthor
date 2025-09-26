"use client";

import React from 'react';
import { cn } from '@/lib/utils';

export interface SidebarContainerProps {
  children: React.ReactNode;
  className?: string;
}

export function SidebarContainer({ children, className }: SidebarContainerProps) {
  return (
    <aside className={cn("hidden md:flex h-screen shrink-0 flex-col border-r bg-sidebar text-sidebar-foreground", className)}>
      {children}
    </aside>
  );
}

export interface SidebarHeaderProps {
  children: React.ReactNode;
  className?: string;
}

export function SidebarHeader({ children, className }: SidebarHeaderProps) {
  return <div className={cn("p-3", className)}>{children}</div>;
}

export interface SidebarContentProps {
  children: React.ReactNode;
  className?: string;
}

export function SidebarContent({ children, className }: SidebarContentProps) {
  return (
    <div className={cn("min-h-0 flex-1 overflow-auto p-2", className)}>
      {children}
    </div>
  );
}

export interface SidebarMobileProps {
  children: React.ReactNode;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SidebarMobile({ children, open, onOpenChange }: SidebarMobileProps) {
  return (
    <div className={cn(
      "fixed inset-0 z-40 md:hidden",
      open ? "block" : "hidden"
    )}
      onClick={() => onOpenChange(false)}
    >
      <div className="absolute inset-0 bg-black/40" />
      <aside
        className="absolute inset-y-0 left-0 w-72 bg-sidebar text-sidebar-foreground shadow-xl border-r"
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </aside>
    </div>
  );
}

export interface SidebarTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {}

export function SidebarTrigger({ className, ...props }: SidebarTriggerProps) {
  return (
    <button
      type="button"
      className={cn("inline-flex h-9 items-center justify-center rounded-md px-2 text-sm hover:bg-muted md:hidden", className)}
      {...props}
    />
  );
}


