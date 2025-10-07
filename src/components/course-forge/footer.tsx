export function AppFooter() {
  return (
    <footer className="mt-auto border-t bg-card/50 text-card-foreground">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="py-6">
          <div className="flex flex-col items-center gap-2 text-xs sm:text-sm text-muted-foreground">
            <p className="text-center">
              © Copyright 2025 <span className="text-foreground">SimpliAuthor</span>
              {' '}
              <a href="/privacy" className="mx-2 underline hover:text-foreground" target="_blank">Privacy Policy</a>
              |
              <a href="/contact" className="ml-2 underline hover:text-foreground"  target="_blank">Contact Us</a>
              {' '}
              <span className="ml-4">Powered by <a href="#" className="underline hover:text-foreground">SimpliAuthor</a></span>
            </p>
            <div className="w-full flex justify-center">
              <div className="h-1 w-[60%] max-w-xl rounded-full bg-foreground/90" />
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
