import { motion, useReducedMotion, useScroll, useSpring } from 'motion/react'
import { useRef } from 'react'
import type { IconType } from 'react-icons'
import { LuSearch, LuLightbulb, LuPenTool, LuCodeXml, LuSend } from 'react-icons/lu'
import { CircleIcon, NumberLabel } from '../ui'

const icons: IconType[] = [LuSearch, LuLightbulb, LuPenTool, LuCodeXml, LuSend]

/** Numbered steps with circled icons; the connecting line draws down as you scroll. */
export function ProcessSteps({ steps }: { steps: readonly { step: string; text: string }[] }) {
  const ref = useRef<HTMLOListElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 85%', 'end 55%'] })
  const scaleY = useSpring(scrollYProgress, { stiffness: 120, damping: 30 })

  return (
    <ol ref={ref} className="relative flex flex-col gap-5">
      <span aria-hidden="true" className="absolute top-6 bottom-6 left-[70px] w-px bg-line" />
      <motion.span
        aria-hidden="true"
        className="absolute top-6 bottom-6 left-[70px] w-px origin-top bg-blue-500"
        style={{ scaleY: reduce ? 1 : scaleY }}
      />
      {steps.map((s, i) => (
        <li key={s.step} className="relative grid grid-cols-[40px_48px_minmax(0,1fr)] items-center gap-x-4">
          <NumberLabel n={i + 1} className="text-[26px] leading-none" />
          <CircleIcon icon={icons[i % icons.length]} size={48} className="relative z-10" />
          <div>
            <h3 className="label-caps text-[12px] font-bold text-orange-700">{s.step}</h3>
            <p className="mt-0.5 text-[15px] leading-snug text-muted">{s.text}</p>
          </div>
        </li>
      ))}
    </ol>
  )
}
