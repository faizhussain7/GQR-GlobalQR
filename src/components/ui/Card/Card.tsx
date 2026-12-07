import { forwardRef } from 'react'
import { View, ViewProps } from 'tamagui'
import { TamaguiElement } from '@tamagui/core'

export interface CardProps extends ViewProps {
  variant?: 'default' | 'elevated' | 'bordered' | 'glass'
  padding?: 'none' | 'sm' | 'md' | 'lg'
}

const variantStyles = {
  default: { bg: '$background' },
  elevated: { bg: '$background', elevation: 4 },
  bordered: { borderWidth: 1, borderColor: '$border', bg: '$background' },
  glass: { bg: '$background/80', backdropFilter: 'blur(10px)' },
}

const paddingStyles = {
  none: {},
  sm: { p: '$3' },
  md: { p: '$4' },
  lg: { p: '$5' },
}

export const Card = forwardRef<TamaguiElement, CardProps>(
  ({ variant = 'default', padding = 'md', children, ...props }, ref) => {
    return (
      <View
        ref={ref}
        borderRadius="$4"
        {...variantStyles[variant]}
        {...paddingStyles[padding]}
        {...props}
      >
        {children}
      </View>
    )
  }
)

Card.displayName = 'Card'

export default Card
