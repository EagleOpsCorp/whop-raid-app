'use client'

import React from 'react'
import { Button, Card, Text } from 'frosted-ui'

interface ErrorBoundaryProps {
  children: React.ReactNode
  fallback?: React.ReactNode
}

interface ErrorBoundaryState {
  hasError: boolean
  error: Error | null
}

export default class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo)
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null })
    // Force a page reload to recover from HMR issues
    if (typeof window !== 'undefined') {
      window.location.reload()
    }
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return <>{this.props.fallback}</>
      }

      return (
        <div className="flex items-center justify-center min-h-screen p-4">
          <Card className="max-w-md">
            <div className="p-6 space-y-4">
              <div className="flex items-center gap-3">
                <span className="text-2xl">⚠️</span>
                <Text as="p" size="5" weight="medium">Something went wrong</Text>
              </div>

              <Text as="p" size="2" color="gray">
                {this.state.error?.message || 'An unexpected error occurred. This might be a temporary issue.'}
              </Text>

              {/* Show dev-only error details */}
              {process.env.NODE_ENV === 'development' && this.state.error && (
                <details className="mt-4">
                  <summary className="cursor-pointer text-sm text-gray-500">Error details</summary>
                  <pre className="mt-2 p-2 bg-gray-100 rounded text-xs overflow-auto">
                    {this.state.error.stack}
                  </pre>
                </details>
              )}

              <Button onClick={this.handleReset} className="w-full">
                🔄 Reload Page
              </Button>
            </div>
          </Card>
        </div>
      )
    }

    return this.props.children
  }
}