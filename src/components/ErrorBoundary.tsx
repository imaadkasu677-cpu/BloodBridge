import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, Home, RefreshCw } from 'lucide-react';
import { ENV } from '../config/env';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected application error occurred.',
    };
  }

  public componentDidCatch(error: Error, info: ErrorInfo): void {
    if (!ENV.isProd) {
      console.error('Unhandled UI error caught by ErrorBoundary:', error, info.componentStack);
    }
  }

  private handleReload = () => {
    window.location.reload();
  };

  private handleGoHome = () => {
    this.setState({ hasError: false, errorMessage: '' });
    window.location.assign('/');
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#101014] px-4 py-12 text-[#F5E9ED]">
          <div
            role="alert"
            className="w-full max-w-md rounded-2xl border border-white/10 bg-[#242027] p-7 text-center shadow-2xl shadow-black/50"
          >
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#D94F70]/30 bg-[#8B1E3F]/25 text-[#D94F70]">
              <AlertTriangle className="h-6 w-6" aria-hidden="true" />
            </div>
            <h1 className="mt-4 text-lg font-bold text-[#F5E9ED]">Something went wrong</h1>
            <p className="mt-2 text-sm leading-relaxed text-[#B8AAB0]">
              BloodBridge encountered an unexpected error. Your stored records were not discarded.
            </p>
            {!ENV.isProd && this.state.errorMessage && (
              <p className="mt-3 rounded-lg border border-[#D94F70]/30 bg-[#18181D] px-3 py-2 font-mono text-xs text-[#F5E9ED]">
                {this.state.errorMessage}
              </p>
            )}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={this.handleReload}
                className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#8B1E3F] to-[#D94F70] px-4 py-2 text-sm font-semibold text-[#F5E9ED] shadow-md shadow-[#8B1E3F]/30 transition-opacity hover:opacity-90"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                Reload Page
              </button>
              <button
                type="button"
                onClick={this.handleGoHome}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#18181D] px-4 py-2 text-sm font-semibold text-[#F5E9ED] transition-colors hover:border-[#D94F70]/40 hover:bg-[#18181D]/80"
              >
                <Home className="h-4 w-4" aria-hidden="true" />
                Return Home
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
