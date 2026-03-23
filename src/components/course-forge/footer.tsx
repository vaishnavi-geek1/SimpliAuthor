export function AppFooter() {
  return (
    <footer className="mt-auto site-footer">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="py-6">
          <div className="flex flex-col items-center gap-2 text-xs sm:text-sm text-slate-300">
            <p className="text-center">
              © Copyright {new Date().getFullYear()} <span className="text-white font-medium">SimpliAuthor</span>
              {' '}
              <a href="/privacy" className="mx-2 underline text-white hover:text-slate-300 transition-colors" target="_blank">Privacy Policy</a>
              |
              <a href="/contact" className="ml-2 underline text-white hover:text-slate-300 transition-colors" target="_blank">Contact Us</a>
              {' '}
              <span className="ml-4">Powered by <a href="#" className="underline text-white hover:text-slate-300 transition-colors">SimpliAuthor</a></span>
            </p>
            <div className="w-full flex justify-center">
              <div className="h-1 w-[60%] max-w-xl rounded-full bg-white/20" />
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
