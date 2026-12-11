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
        <div className="flex min-h-screen items-center justify-center bg-[#071C20] px-4 py-12 text-[#F1F5F9]">
          <div
            role="alert"
            className="w-full max-w-md rounded-2xl border border-[#285057]/70 bg-[#102B30] p-7 text-center shadow-2xl shadow-black/50"
          >
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#FF4F87]/30 bg-[#FF4F87]/25 text-[#FF4F87]">
              <AlertTriangle className="h-6 w-6" aria-hidden="true" />
            </div>
            <h1 className="mt-4 text-lg font-bold text-[#F1F5F9]">Something went wrong</h1>
            <p className="mt-2 text-sm leading-relaxed text-[#B4C8C9]">
              BloodBridge encountered an unexpected error. Your stored records were not discarded.
            </p>
            {!ENV.isProd && this.state.errorMessage && (
              <p className="mt-3 rounded-lg border border-[#FF4F87]/30 bg-[#10343A] px-3 py-2 font-mono text-xs text-[#F1F5F9]">
                {this.state.errorMessage}
              </p>
            )}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={this.handleReload}
                className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#FF4F87] to-[#FF4F87] px-4 py-2 text-sm font-semibold text-[#F1F5F9] shadow-md shadow-[#FF4F87]/30 transition-opacity hover:opacity-90"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                Reload Page
              </button>
              <button
                type="button"
                onClick={this.handleGoHome}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#285057] bg-[#10343A] px-4 py-2 text-sm font-semibold text-[#F1F5F9] transition-colors hover:border-[#FF4F87]/40 hover:bg-[#10343A]/80"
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
