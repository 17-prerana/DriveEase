import React from 'react';
import { Link } from 'react-router-dom';

export default class AppErrorBoundary extends React.Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    console.error('Application page failed to render:', error);
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return <div className="page"><div className="container narrow-page"><div className="empty-state"><span className="eyebrow accent">DriveEase</span><h2>Something went wrong.</h2><p>Refresh the page or return home to continue your journey.</p><Link to="/" className="button">Back to home</Link></div></div></div>;
  }
}
