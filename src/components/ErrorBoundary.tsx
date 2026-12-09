import { Component, type ErrorInfo, type ReactNode } from 'react'

type Props = {
  children: ReactNode
  title?: string
}

type State = {
  hasError: boolean
}

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false }

  static getDerivedStateFromError(): State {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('ErrorBoundary', error, info.componentStack)
  }

  private reload = () => {
    window.location.reload()
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="errorboundary" role="alert">
          <div className="errorboundary__box">
            <h2 className="errorboundary__title">
              {this.props.title ?? 'Algo salió mal'}
            </h2>
            <p className="errorboundary__text">
              Ocurrió un error inesperado. Recarga la página para continuar.
            </p>
            <button
              type="button"
              className="btn btn--primary"
              onClick={this.reload}
            >
              Recargar
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}
