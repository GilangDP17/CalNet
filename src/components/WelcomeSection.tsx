import { ArrowUpRight, Binary, Calculator } from 'lucide-react'
import { QuickCalculatorInput } from './QuickCalculatorInput'
import { useLanguage } from '../lib/language'

interface WelcomeSectionProps {
  onStart: () => void
  onExplore: () => void
  onCalculate: (ip: string, cidr: string) => void
}

export function WelcomeSection({ onStart, onExplore, onCalculate }: WelcomeSectionProps) {
  const { t } = useLanguage()

  return (
    <section className="dashboard-welcome">
      <div className="dashboard-welcome-intro">
        <div className="welcome-mark"><img src="/calnet-mark.svg" alt="" /></div>
        <h1>{t.dashboardWelcome}</h1>
        <p>{t.dashboardQuestion}</p>
      </div>

      <div className="dashboard-shortcuts">
        <button className="shortcut-card" onClick={onStart}>
          <span className="shortcut-card-top">
            <span className="shortcut-icon"><Calculator size={19} /></span>
            <ArrowUpRight className="shortcut-arrow" size={17} />
          </span>
          <strong>{t.dashboardCalculateTitle}</strong>
          <small>{t.dashboardCalculateDescription}</small>
        </button>
        <button className="shortcut-card" onClick={onExplore}>
          <span className="shortcut-card-top">
            <span className="shortcut-icon"><Binary size={19} /></span>
            <ArrowUpRight className="shortcut-arrow" size={17} />
          </span>
          <strong>{t.dashboardBinaryTitle}</strong>
          <small>{t.dashboardBinaryDescription}</small>
        </button>
      </div>

      <div className="dashboard-composer">
        <QuickCalculatorInput onCalculate={onCalculate} />
        <span>{t.calculationsLocal}</span>
      </div>
    </section>
  )
}
