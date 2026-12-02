'use client';

export default function GlobalError({ reset }) {
  return (
    <html lang="en">
      <body className="bg-slate-50 text-slate-900 min-h-screen flex items-center justify-center p-4 font-sans">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-xl p-8 text-center space-y-4">
          <h1 className="text-xl font-bold">Application Error</h1>
          <p className="text-xs text-slate-600">
            A critical rendering error occurred. Please reload the page.
          </p>
          <button
            type="button"
            onClick={() => reset?.()}
            className="px-4 py-2 bg-blue-600 text-white text-xs font-semibold rounded-lg hover:bg-blue-700"
          >
            Reload View
          </button>
        </div>
      </body>
    </html>
  );
}
