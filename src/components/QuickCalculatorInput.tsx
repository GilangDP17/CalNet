import { useState, type FormEvent } from 'react'
import { ArrowRight } from 'lucide-react'
import { calculateSubnet } from '../lib/subnet'
import { translateSubnetError, useLanguage } from '../lib/language'

interface QuickCalculatorInputProps {
  onCalculate: (ip: string, cidr: string) => void
}

export function QuickCalculatorInput({ onCalculate }: QuickCalculatorInputProps) {
  const { language, t } = useLanguage()
  const [value, setValue] = useState('')
  const [error, setError] = useState('')

  function submit(event: FormEvent) {
    event.preventDefault()
    const match = /^(\d{1,3}(?:\.\d{1,3}){3})\/(\d{1,2})$/.exec(value.trim())
    if (!match) {
      setError('quick-format')
      return
    }

    const [, ip, cidr] = match
    const result = calculateSubnet(ip, cidr)
    if (!result.ok) {
      setError(result.error)
      return
    }

    setError('')
    onCalculate(ip, cidr)
  }

  return (
    <div className="quick-calculator">
      <form onSubmit={submit} noValidate>
        <label htmlFor="quick-ipv4">{t.quickHeading}</label>
        <div className={`quick-input-row ${error ? 'has-error' : ''}`}>
          <input
            id="quick-ipv4"
            value={value}
            onChange={(event) => {
              setValue(event.target.value)
              if (error) setError('')
            }}
            placeholder={t.quickPlaceholder}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'quick-ipv4-error' : undefined}
            autoComplete="off"
          />
          <button type="submit" aria-label={t.quickCalculateAria}>
            <ArrowRight size={18} />
          </button>
        </div>
      </form>
      {error && <p className="quick-error" id="quick-ipv4-error" role="alert">{error === 'quick-format' ? t.quickInvalidFormat : translateSubnetError(error, language)}</p>}
    </div>
  )
}
