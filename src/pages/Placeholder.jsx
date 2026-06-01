// Placeholder page for unimplemented sections
export default function Placeholder({ title }) {
  return (
    <div>
      <h1 className="text-xl font-semibold text-gray-900 mb-6">{title}</h1>
      <div className="bg-white rounded-xl border border-gray-200 py-20 flex flex-col items-center gap-3 text-center">
        <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center">
          <span className="text-2xl">🚧</span>
        </div>
        <p className="text-base font-medium text-gray-700">Coming Soon</p>
        <p className="text-sm text-gray-400">This section is under construction.</p>
      </div>
    </div>
  )
}
