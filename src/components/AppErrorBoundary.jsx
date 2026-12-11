import React from 'react'
import { Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { isChunkLoadError } from '@/lib/lazyWithRetry'
import { reloadAppOnce } from '@/lib/pwaUpdate'

function isChunkFailure(error) {
  const message = typeof error?.message === 'string' ? error.message : ''
  return message.includes('Failed to fetch dynamically imported module') || isChunkLoadError(error)
}

/**
 * Last-resort boundary for real render errors.
 *
 * Stale-chunk failures trigger a one-time reload via reloadAppOnce (guarded in
 * sessionStorage so it cannot loop), showing a transient spinner only while
 * that reload is in flight and falling back to a recoverable prompt otherwise.
 */
export default class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = {
      hasError: false,
      errorMessage: '',
      isChunkError: false,
      isReloading: false,
    }
    this.reloadFallbackTimer = null
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'Unexpected application error',
      isChunkError: isChunkFailure(error),
      isReloading: false,
    }
  }

  clearReloadTimer() {
    if (this.reloadFallbackTimer) {
      clearTimeout(this.reloadFallbackTimer)
      this.reloadFallbackTimer = null
    }
  }

  componentWillUnmount() {
    this.clearReloadTimer()
  }

  componentDidCatch(error, info) {
    console.error('AppErrorBoundary caught an error:', error, info)

    if (isChunkFailure(error)) {
      // Trigger at most one auto-reload per 10s window. Only show the spinner
      // while that reload is actively in flight; otherwise fall back to the
      // recoverable UI so the user is never stuck on an infinite spinner.
      const reloading = reloadAppOnce({ reason: 'chunk-error' })
      if (reloading) {
        this.setState({ isReloading: true })
        this.clearReloadTimer()
        this.reloadFallbackTimer = setTimeout(() => {
          this.setState({ isReloading: false })
        }, 3500)
      }
    }
  }

  handleReload = () => {
    reloadAppOnce({ reason: 'manual-reload', force: true })
  }

  handleReset = () => {
    this.clearReloadTimer()
    this.setState({
      hasError: false,
      errorMessage: '',
      isChunkError: false,
      isReloading: false,
    })
  }

  renderChunkRecovery() {
    const heightClass = this.props.inline ? 'min-h-[60vh]' : 'min-h-[100dvh]'
    return (
      <div
        role="status"
        aria-label="Restarting TrustBreak AI"
        className={`flex ${heightClass} w-full items-center justify-center`}
        style={{ background: 'var(--tb-bg)' }}
      >
        <Loader2 className="h-5 w-5 animate-spin" style={{ color: 'var(--tb-neon)' }} />
      </div>
    )
  }

  renderApplicationError() {
    const { errorMessage, isChunkError } = this.state
    const wrapperClass = this.props.inline
      ? 'flex min-h-[60vh] w-full items-center justify-center px-4 py-10'
      : 'flex min-h-screen w-full items-center justify-center overflow-y-auto px-4 py-10'

    return (
      <div
        className={wrapperClass}
        style={this.props.inline ? undefined : { minHeight: '100dvh', background: 'var(--tb-bg)' }}
      >
        <div
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="tb-app-error-title"
          className="tb-card w-full max-w-lg space-y-4 rounded-2xl p-5 text-center sm:p-6 sm:text-left"
        >
          <p
            className="text-xs font-bold uppercase tracking-widest"
            style={{ color: isChunkError ? 'var(--tb-neon)' : 'var(--tb-red)' }}
          >
            {isChunkError ? 'Module Load Interrupted' : 'Application Error'}
          </p>
          <h1 id="tb-app-error-title" className="text-xl font-extrabold text-white sm:text-2xl">
            {isChunkError ? 'Could not load this view.' : 'Something went wrong.'}
          </h1>
          <p className="text-sm" style={{ color: 'var(--tb-text-dim)' }}>
            {isChunkError
              ? 'The page module failed to download—either a new version was deployed or your connection dropped. Try again or reload the app.'
              : 'TrustBreak AI encountered an unexpected error. Your session is safe, but this view could not render.'}
          </p>
          <div
            className="break-all rounded-xl px-3 py-2 text-xs font-medium"
            style={{ background: 'var(--tb-surface-2)', color: '#8fa8c8' }}
          >
            {errorMessage}
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button className="w-full rounded-xl sm:w-auto" onClick={this.handleReset}>
              Try Again
            </Button>
            <Button
              variant="outline"
              className="w-full rounded-xl sm:w-auto"
              onClick={this.handleReload}
              style={{ background: 'transparent', color: 'var(--tb-neon)' }}
            >
              Reload App
            </Button>
          </div>
        </div>
      </div>
    )
  }

  render() {
    if (!this.state.hasError) return this.props.children
    if (this.state.isChunkError && this.state.isReloading) return this.renderChunkRecovery()
    return this.renderApplicationError()
  }
}
