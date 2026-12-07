import React from 'react';

/**
 * Last safety net: if any screen crashes while rendering, show a friendly page instead of a blank one.
 * No technical details are shown to visitors (they can reveal how the app works); they go to the console only.
 */
export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error) {
    console.error('Screen crashed', error);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main className="crash-screen" role="alert">
        <div className="crash-card">
          <h1>Something went wrong</h1>
          <p>This page could not be shown. Your saved details are safe. Please reload the page and try again.</p>
          <div className="crash-actions">
            <button type="button" className="button button-primary" onClick={() => window.location.reload()}>Reload page</button>
            <a className="button button-outline" href="/">Go to home</a>
          </div>
          <p className="crash-help">If this keeps happening, contact the SevaPoint centre.</p>
        </div>
      </main>
    );
  }
}
