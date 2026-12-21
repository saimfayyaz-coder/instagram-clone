import React, { type ErrorInfo, type ReactNode } from 'react';
import { monitoring } from './monitoring';

interface AppErrorBoundaryProps {
  children: ReactNode;
  // Shown instead of the crashed tree; calling retry renders the children again
  renderFallback: (retry: () => void) => ReactNode;
}

interface AppErrorBoundaryState {
  hasError: boolean;
}

// Catches render crashes below it, reports them and shows a fallback instead of a blank app
export class AppErrorBoundary extends React.Component<
  AppErrorBoundaryProps,
  AppErrorBoundaryState
> {
  state: AppErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): AppErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    monitoring.captureError(error, { componentStack: info.componentStack });
  }

  private retry = (): void => {
    this.setState({ hasError: false });
  };

  render(): ReactNode {
    return this.state.hasError ? this.props.renderFallback(this.retry) : this.props.children;
  }
}
