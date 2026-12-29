import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string | null;
}

/**
 * Catches unexpected rendering errors so users see a recovery screen
 * instead of a blank page.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: null,
  };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected error occurred.',
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('TaskFlow runtime error:', error, errorInfo);
  }

  private handleReset = (): void => {
    this.setState({ hasError: false, errorMessage: null });
  };

  private handleReload = (): void => {
    window.location.reload();
  };

  public render(): ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <main className="error-boundary" role="alert">
        <div className="error-boundary__card">
          <div className="error-boundary__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path d="M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z" />
            </svg>
          </div>
          <h1 className="error-boundary__title">Something went wrong</h1>
          <p className="error-boundary__message">
            TaskFlow ran into an unexpected error while rendering this view. Your saved tasks in
            localStorage are safe.
          </p>
          {this.state.errorMessage && (
            <p className="error-boundary__details">{this.state.errorMessage}</p>
          )}
          <div className="error-boundary__actions">
            <button type="button" className="btn btn--secondary" onClick={this.handleReset}>
              Try again
            </button>
            <button type="button" className="btn btn--primary" onClick={this.handleReload}>
              Reload page
            </button>
          </div>
        </div>
      </main>
    );
  }
}
