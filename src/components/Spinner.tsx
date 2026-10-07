export function Spinner({ label }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-10 text-zinc-400">
      <div className="h-14 w-14 animate-spin rounded-full border-4 border-zinc-700 border-t-brand" />
      {label && <p className="mt-6 text-xl">{label}</p>}
    </div>
  )
}

export function FullScreenSpinner({ label }: { label?: string }) {
  return (
    <div className="flex h-screen items-center justify-center">
      <Spinner label={label} />
    </div>
  )
}
