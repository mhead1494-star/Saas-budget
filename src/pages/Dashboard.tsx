import { useMemo } from 'react'
import { useStore, monthlyIncomeOf } from '../store/useStore'
import { computeHealthScore } from '../lib/financialHealth'
import { generateInsights } from '../lib/insights'
import { generateWeeklyCheckIn } from '../lib/weeklyCheckIn'
import { totalBalance, monthKey, monthSpend, monthIncome, trailingMonths, categoryBreakdown, balanceTrend } from '../lib/selectors'
import { todayISO } from '../lib/format'
import { KpiCards } from '../components/dashboard/KpiCards'
import { HealthScoreCard } from '../components/dashboard/HealthScoreCard'
import { InsightsFeed } from '../components/dashboard/InsightsFeed'
import { WeeklyCheckInCard } from '../components/dashboard/WeeklyCheckInCard'
import { SpendingDonut } from '../components/dashboard/SpendingDonut'
import { TrendChart } from '../components/dashboard/TrendChart'
import { BalanceTrendChart } from '../components/dashboard/BalanceTrendChart'

export function Dashboard() {
  const accounts = useStore((s) => s.accounts)
  const transactions = useStore((s) => s.transactions)
  const categories = useStore((s) => s.categories)
  const subscriptions = useStore((s) => s.subscriptions)
  const sinkingFunds = useStore((s) => s.sinkingFunds)
  const debts = useStore((s) => s.debts)
  const profile = useStore((s) => s.profile)
  const dismissedInsightIds = useStore((s) => s.dismissedInsightIds)
  const dismissInsight = useStore((s) => s.dismissInsight)
  const dismissedCheckInWeeks = useStore((s) => s.dismissedCheckInWeeks)
  const dismissCheckInWeek = useStore((s) => s.dismissCheckInWeek)

  const monthlyIncome = monthlyIncomeOf(profile)
  const thisKey = monthKey(new Date().toISOString().slice(0, 10))

  const balance = useMemo(() => totalBalance(accounts), [accounts])
  const spentThisMonth = useMemo(() => monthSpend(transactions, thisKey), [transactions, thisKey])
  const incomeThisMonth = useMemo(() => monthIncome(transactions, thisKey) || monthlyIncome, [transactions, thisKey, monthlyIncome])
  const netCashFlow = incomeThisMonth - spentThisMonth

  const healthScore = useMemo(
    () => computeHealthScore({ accounts, categories, transactions, subscriptions, debts, monthlyIncome }),
    [accounts, categories, transactions, subscriptions, debts, monthlyIncome],
  )

  const insights = useMemo(
    () =>
      generateInsights({ categories, transactions, sinkingFunds, subscriptions, monthlyIncome }).filter(
        (i) => !dismissedInsightIds.includes(i.id),
      ),
    [categories, transactions, sinkingFunds, subscriptions, monthlyIncome, dismissedInsightIds],
  )

  const trend = useMemo(() => trailingMonths(transactions, 6), [transactions])
  const donutData = useMemo(() => categoryBreakdown(categories, transactions, thisKey), [categories, transactions, thisKey])
  const balanceHistory = useMemo(() => balanceTrend(balance, transactions, 6), [balance, transactions])

  const checkIn = useMemo(
    () =>
      generateWeeklyCheckIn({
        categories,
        transactions,
        subscriptions,
        debts,
        sinkingFunds,
        monthlyIncome,
        today: todayISO(),
      }),
    [categories, transactions, subscriptions, debts, sinkingFunds, monthlyIncome],
  )
  const showCheckIn = !dismissedCheckInWeeks.includes(checkIn.weekKey)

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-text">Dashboard</h1>
        <p className="mt-1 text-sm text-text-muted">Here's where things stand this month.</p>
      </div>

      {showCheckIn && <WeeklyCheckInCard checkIn={checkIn} onDismiss={() => dismissCheckInWeek(checkIn.weekKey)} />}

      <KpiCards
        totalBalance={balance}
        monthlyIncome={incomeThisMonth}
        monthlySpent={spentThisMonth}
        netCashFlow={netCashFlow}
        healthScoreSlot={<HealthScoreCard result={healthScore} />}
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <TrendChart data={trend} />
        </div>
        <InsightsFeed insights={insights} onDismiss={dismissInsight} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <SpendingDonut data={donutData} />
        <BalanceTrendChart data={balanceHistory} />
      </div>
    </div>
  )
}
