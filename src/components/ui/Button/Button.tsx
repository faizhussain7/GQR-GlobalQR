import React, { forwardRef } from 'react'
import { Button as TamaguiButton, ButtonProps as TamaguiButtonProps, Text, Spinner } from 'tamagui'
import { TamaguiElement } from '@tamagui/core'

export interface ButtonProps extends TamaguiButtonProps {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  leftIcon?: React.ReactNode
  rightIcon?: React.ReactNode
  isLoading?: boolean
  isDisabled?: boolean
}

const variantStyles = {
  primary: {
    bg: '$accentBlue',
    color: 'white',
    hoverStyle: { bg: '$accentBlue' },
    pressStyle: { bg: '$accentBlue' },
  },
  secondary: {
    bg: '$gray2',
    color: '$gray12',
    hoverStyle: { bg: '$gray3' },
    pressStyle: { bg: '$gray4' },
  },
  outline: {
    borderWidth: 1,
    borderColor: '$gray8',
    bg: 'transparent',
    color: '$gray12',
    hoverStyle: { bg: '$gray1' },
    pressStyle: { bg: '$gray2' },
  },
  ghost: {
    bg: 'transparent',
    color: '$gray12',
    hoverStyle: { bg: '$gray1' },
    pressStyle: { bg: '$gray2' },
  },
  danger: {
    bg: '$accentRed',
    color: 'white',
    hoverStyle: { bg: '$accentRed' },
    pressStyle: { bg: '$accentRed' },
  },
}

const sizeStyles = {
  sm: { px: '$2', py: '$1.5', gap: '$1.5' },
  md: { px: '$3', py: '$2', gap: '$2' },
  lg: { px: '$4', py: '$2.5', gap: '$2.5' },
}

export const Button = forwardRef<TamaguiElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      leftIcon,
      rightIcon,
      isLoading = false,
      isDisabled = false,
      children,
      ...props
    },
    ref
  ) => {
    return (
      <TamaguiButton
        ref={ref}
        borderRadius="$4"
        fontWeight="600"
        disabled={isDisabled || isLoading}
        {...variantStyles[variant]}
        {...sizeStyles[size]}
        {...props}
      >
        {isLoading ? (
          <Spinner size={size === 'sm' ? 'small' : 'large'} />
        ) : (
          <>
            {leftIcon && <>{leftIcon}</>}
            <Text>{children}</Text>
            {rightIcon && <>{rightIcon}</>}
          </>
        )}
      </TamaguiButton>
    )
  }
)

Button.displayName = 'Button'

export default Button
