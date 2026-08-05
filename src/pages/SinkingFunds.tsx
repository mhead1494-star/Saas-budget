import { useState } from 'react'
import { useStore } from '../store/useStore'
import { Card, CardHeader } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'
import { Button } from '../components/ui/Button'
import { SinkingFundCard } from '../components/sinkingfunds/SinkingFundCard'
import { AddSinkingFundModal } from '../components/AddSinkingFundModal'
import { formatCurrency } from '../lib/format'

export function SinkingFunds() {
  const funds = useStore((s) => s.sinkingFunds)
  const [addOpen, setAddOpen] = useState(false)

  const totalSaved = funds.reduce((s, f) => s + f.currentAmount, 0)
  const totalTarget = funds.reduce((s, f) => s + f.targetAmount, 0)

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-text">Sinking Funds</h1>
          <p className="mt-1 text-sm text-text-muted">Goal-based savings, separate from your everyday budget.</p>
        </div>
        <Button onClick={() => setAddOpen(true)}>+ New goal</Button>
      </div>

      {funds.length > 0 && (
        <Card>
          <CardHeader title="Total saved across all funds" />
          <p className="text-3xl font-bold text-text">{formatCurrency(totalSaved)}</p>
          <p className="mt-1 text-sm text-text-muted">of {formatCurrency(totalTarget)} across {funds.length} goal{funds.length === 1 ? '' : 's'}</p>
        </Card>
      )}

      {funds.length === 0 ? (
        <EmptyState
          icon="🎯"
          title="No sinking funds yet"
          description="Create a goal like an Emergency Fund or Vacation to start saving with a clear target."
          action={<Button onClick={() => setAddOpen(true)}>Create your first goal</Button>}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {funds.map((f) => (
            <SinkingFundCard key={f.id} fund={f} />
          ))}
        </div>
      )}

      <AddSinkingFundModal open={addOpen} onClose={() => setAddOpen(false)} />
    </div>
  )
}
