import { Check } from 'lucide-react'
export default function Logo() {
  return (
    <a href="#/" className="flex items-center gap-2.5 text-[22px] font-extrabold text-ink no-underline">
      <span className="grid h-[34px] w-[34px] place-items-center rounded-[10px] bg-gradient-to-br from-primary to-deep"><Check size={20} strokeWidth={3.2} color="#fff" aria-hidden /></span>
      Taskly
    </a>
  )
}
