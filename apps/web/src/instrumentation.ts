export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    if (process.env.DD_SERVICE !== undefined) {
      // setup datadog tracing
      const { initTracer } = await import('@acme/logging/tracer')
      initTracer({ service: process.env.DD_SERVICE })
    }
  }
}
