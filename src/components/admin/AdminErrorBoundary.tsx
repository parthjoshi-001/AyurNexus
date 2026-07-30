import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertOctagon, RefreshCw, Shield } from 'lucide-react';

interface Props {
  children: ReactNode;
  fallbackMessage?: string;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class AdminErrorBoundary extends Component<Props, State> {
  public override state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public override componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Admin Dashboard Rendering Exception:', error, errorInfo);
  }

  private handleRetry = () => {
    this.setState({ hasError: false, error: null });
  };

  public override render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[75vh] flex items-center justify-center p-6 bg-[#FAF8F5]">
          <div className="max-w-xl w-full bg-white rounded-3xl border border-amber-200 shadow-2xl p-8 space-y-6 text-center">
            <div className="w-16 h-16 bg-amber-100 text-amber-600 rounded-2xl flex items-center justify-center mx-auto">
              <AlertOctagon className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <h2 className="font-serif text-2xl font-bold text-slate-900">
                Dashboard Execution Warning
              </h2>
              <p className="text-xs font-semibold text-amber-800 bg-amber-50 p-3 rounded-xl border border-amber-200 font-mono break-all leading-relaxed">
                {this.state.error?.message || this.props.fallbackMessage || "Dashboard loaded, but component view is missing"}
              </p>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              An exception occurred during dashboard initialization or rendering. The Error Boundary captured the issue to prevent a blank screen crash.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 pt-2 justify-center">
              <button
                onClick={this.handleRetry}
                className="px-5 py-2.5 rounded-xl bg-[#064E3B] text-white text-xs font-bold hover:bg-[#047857] transition shadow-md flex items-center justify-center gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                Retry Loading Dashboard
              </button>

              <button
                onClick={() => {
                  window.location.href = '/admin-secure-gate';
                }}
                className="px-5 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200 transition flex items-center justify-center gap-2"
              >
                <Shield className="w-4 h-4" />
                Return to Security Gate
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
