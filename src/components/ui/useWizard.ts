import { useState } from 'react'

/**
 * useWizard — tiny step state for multi-step forms (register, onboarding,
 * any long form that should fit one screen per step instead of scrolling).
 * The page owns validation: call next() only after the current step
 * validates, and pass goTo to the Stepper so users can revisit steps
 * they already completed.
 */
export function useWizard(totalSteps: number, initialStep = 0) {
  const [step, setStep] = useState(initialStep)
  const [maxStep, setMaxStep] = useState(initialStep)

  function goTo(index: number): void {
    if (index < 0 || index >= totalSteps || index > maxStep) return
    setStep(index)
  }

  function next(): void {
    setStep((current) => {
      const nextStep = Math.min(current + 1, totalSteps - 1)
      setMaxStep((max) => Math.max(max, nextStep))
      return nextStep
    })
  }

  function back(): void {
    setStep((current) => Math.max(current - 1, 0))
  }

  return {
    step,
    maxStep,
    isFirst: step === 0,
    isLast: step === totalSteps - 1,
    next,
    back,
    goTo,
  }
}
