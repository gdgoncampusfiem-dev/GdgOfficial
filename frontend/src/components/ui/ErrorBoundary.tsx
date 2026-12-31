import React, { Component, type ErrorInfo, type ReactNode } from 'react';
import Link from 'next/link';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Unhandled UI error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="min-h-screen bg-[#F3F0E8] text-[#050505] font-sans flex flex-col items-center justify-center px-6 text-center">
          <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#EA4335] mb-3">
            Something went wrong
          </p>
          <h1 className="text-3xl sm:text-4xl font-black uppercase tracking-tight mb-3">
            Unexpected Display Error
          </h1>
          <p className="text-sm sm:text-base text-[#575550] max-w-md mb-7 font-light">
            We encountered a temporary rendering issue. Refresh the page or return home to continue.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 rounded-full border-[1.5px] border-[#050505] bg-white text-sm font-bold text-[#050505] shadow-[3px_3px_0px_#050505] hover:bg-[#050505] hover:text-[#F3F0E8] transition-all cursor-pointer"
            >
              Reload Page
            </button>
            <Link
              href="/"
              onClick={() => this.setState({ hasError: false })}
              className="px-5 py-2.5 rounded-full border-[1.5px] border-[#050505] bg-white text-sm font-bold text-[#050505] shadow-[3px_3px_0px_#050505] hover:bg-[#050505] hover:text-[#F3F0E8] transition-all"
            >
              Go Home
            </Link>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}
