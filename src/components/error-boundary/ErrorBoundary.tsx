import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
  };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return {
      hasError: true,
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Ошибка отображения приложения:', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <section role="alert">
          <h2>Не удалось отобразить приложение</h2>
          <p>Попробуйте перезагрузить страницу.</p>
        </section>
      );
    }

    return this.props.children;
  }
}
