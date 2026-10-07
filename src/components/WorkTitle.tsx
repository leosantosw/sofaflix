import { useState } from 'react'

interface Props {
  title: string
  logo: string | null | undefined
  logoClassName: string
  textClassName: string
}

export function WorkTitle({ title, logo, logoClassName, textClassName }: Props) {
  const [failedLogo, setFailedLogo] = useState<string | null>(null)

  if (!logo || failedLogo === logo) return <h1 className={textClassName}>{title}</h1>

  return (
    <h1>
      <img
        key={logo}
        src={logo}
        alt={title}
        decoding="async"
        onError={() => setFailedLogo(logo)}
        className={`object-contain object-left drop-shadow-[0_2px_12px_rgba(0,0,0,0.8)] ${logoClassName}`}
      />
    </h1>
  )
}
