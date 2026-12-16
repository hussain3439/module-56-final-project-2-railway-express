type Props = {
  searchParams: Promise<Record<string, string>>
}

export default async function SearchPage({ searchParams }: Props) {
  const params = await searchParams

  return (
    <main className="mx-auto max-w-xl px-4 py-16">
      <h1 className="mb-6 text-2xl font-bold text-railway-forest">Your search</h1>

      <div className="divide-y rounded-2xl border bg-white px-5 shadow-sm">
        {Object.entries(params).map(([key, value]) => (
          <div key={key} className="flex justify-between py-3">
            <span className="capitalize text-railway-slate">{key}</span>
            <span className="font-medium text-railway-forest">{value}</span>
          </div>
        ))}
      </div>
    </main>
  )
}