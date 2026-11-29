import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-20 text-center">
      <span className="inline-block rounded-sm border-2 border-[#1E293B] bg-white px-3 py-1 font-mono text-xs font-bold text-[#1E293B]">
        ERROR 404
      </span>
      <h1 className="mt-4 text-3xl font-extrabold text-[#1E293B]">Page Not Found</h1>
      <p className="mt-2 text-sm text-slate-700">
        The requested URL does not exist or has been moved.
      </p>
      <div className="mt-8">
        <Link
          to="/"
          className="inline-flex min-h-[52px] items-center justify-center rounded-sm border-2 border-[#1E293B] bg-[#C2410C] px-6 py-3 text-sm font-extrabold text-white"
        >
          Return to Homepage
        </Link>
      </div>
    </div>
  )
}