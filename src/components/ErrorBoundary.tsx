import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error?.message || 'Unexpected error occurred' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen cosmic-bg flex items-center justify-center p-6 text-white">
          <div className="glass-panel rounded-3xl p-8 max-w-md w-full text-center space-y-4">
            <img
              src="/assets/aistudio/1795446158149_a25c74ac.jpg"
              alt="Mostaqbalak"
              className="w-16 h-16 rounded-2xl mx-auto object-cover border border-[#FFC247]/40"
            />
            <h2 className="text-xl font-bold font-display">Something paused unexpectedly</h2>
            <p className="text-sm text-slate-300 break-words">
              {this.state.message}
            </p>
            <button
              onClick={() => window.location.reload()}
              className="w-full min-h-[48px] rounded-2xl bg-gradient-to-r from-[#7255E8] to-[#32B8FF] font-semibold text-white shadow-lg shadow-[#7255E8]/30 cursor-pointer"
            >
              Reload Mostaqbalak
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
