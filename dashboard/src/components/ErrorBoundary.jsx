import React from 'react';
import { AlertTriangle } from 'lucide-react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, errorMessage: error?.message || 'Unexpected rendering error' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="m-6 rounded-xl border border-red-200 bg-white p-6 text-slate-800 shadow-sm">
          <div className="flex items-center gap-2 text-[#B91C1C]">
            <AlertTriangle className="h-5 w-5" />
            <h2 className="text-sm font-bold">Display Error</h2>
          </div>
          <p className="mt-2 text-xs text-[#475569]">
            Something went wrong while rendering this view: <code>{this.state.errorMessage}</code>
          </p>
          <button
            type="button"
            onClick={() => this.setState({ hasError: false, errorMessage: '' })}
            className="mt-3 rounded bg-[#141A23] px-3 py-1.5 text-xs font-semibold text-white"
          >
            Retry View
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
