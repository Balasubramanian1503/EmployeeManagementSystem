import { Component } from 'react';

// Catches render errors, including rejected promises read with use().
export default class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidUpdate(prevProps) {
    if (this.state.error && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ error: null });
    }
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="error-panel" role="alert">
        <p>Something went wrong: {this.state.error.message}</p>
        <button onClick={this.props.onRetry}>Try again</button>
      </div>
    );
  }
}
