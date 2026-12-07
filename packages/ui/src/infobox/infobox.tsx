import type { SlotsToClasses } from '@opengovsg/oui-theme'
import {
  BiSolidCheckCircle,
  BiSolidErrorCircle,
  BiSolidInfoCircle,
} from 'react-icons/bi'

import type { InfoboxSlots, InfoboxVariantProps } from './infobox.styles'
import { infoboxStyles } from './infobox.styles'

interface InfoboxProps extends InfoboxVariantProps {
  children: React.ReactNode
  icon?: React.ReactNode | null
  className?: string
  classNames?: SlotsToClasses<InfoboxSlots>
}

export const Infobox = ({
  variant,
  size,
  icon: iconProp,
  className,
  classNames,
  children,
}: InfoboxProps) => {
  const styles = infoboxStyles({ size, variant })

  const icon = (() => {
    if (iconProp === null) {
      return null
    }

    const iconClassName = styles.icon({ className: classNames?.icon })

    if (iconProp !== undefined) {
      return <div className={iconClassName}>{iconProp}</div>
    }

    switch (variant) {
      case 'error': {
        return <BiSolidErrorCircle className={iconClassName} />
      }

      case 'success': {
        return <BiSolidCheckCircle className={iconClassName} />
      }

      case 'info':
      case 'warning':
      case undefined: {
        return <BiSolidInfoCircle className={iconClassName} />
      }

      default: {
        return <BiSolidInfoCircle className={iconClassName} />
      }
    }
  })()

  return (
    <div
      className={styles.base({
        className: className ?? classNames?.base,
      })}
    >
      {icon}
      {children}
    </div>
  )
}
