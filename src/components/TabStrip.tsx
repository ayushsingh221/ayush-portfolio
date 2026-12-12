import type { KeyboardEvent, ReactNode } from 'react'

type Props = {
  id: string; label: string; labels: string[]; active: number; onChange: (index: number) => void
  className?: string; hover?: boolean; renderLabel?: (label: string, index: number) => ReactNode
}
export function TabStrip({ id, label, labels, active, onChange, className='', hover=false, renderLabel }: Props) {
  function handleKey(e: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next = index
    if (e.key === 'ArrowRight') next = (index+1)%labels.length
    else if (e.key === 'ArrowLeft') next = (index+labels.length-1)%labels.length
    else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = labels.length-1
    else return
    e.preventDefault()
    onChange(next)
    document.getElementById(id+'-tab-'+next)?.focus()
  }
  return <div className={'tabs '+className} role="tablist" aria-label={label}>
    {labels.map((name,i)=><button key={name} id={id+'-tab-'+i} type="button" role="tab" aria-selected={active===i} tabIndex={i===active ? 0 : -1}
      aria-controls={id+'-panel'} onClick={()=>onChange(i)} onKeyDown={e=>handleKey(e,i)}
      onPointerEnter={e=>{ if (hover && e.pointerType==='mouse' && matchMedia('(hover: hover)').matches) onChange(i) }}>
      {renderLabel ? renderLabel(name,i) : name}
    </button>)}
  </div>
}
