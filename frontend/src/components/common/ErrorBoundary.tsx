import { Component, type ErrorInfo, type ReactNode } from "react";
import { PageHeader } from "./UI";

export default class ErrorBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    console.error("The application could not render.");
  }

  render() {
    if (this.state.failed) {
      return (
        <main className="page-shell py-10" role="alert">
          <PageHeader
            eyebrow="Something went wrong"
            title="A little"
            accent="interruption"
          />
          <p className="my-4">Reload the page to try again.</p>
          <button
            className="btn-primary"
            onClick={() => window.location.reload()}
          >
            Reload page
          </button>
        </main>
      );
    }
    return this.props.children;
  }
}
