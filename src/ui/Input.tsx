import { Input as Field } from '@tamagui/input'
import type { ComponentProps } from 'react'
import { usePalette } from './palette'

export function Input(props: ComponentProps<typeof Field>) {
  const palette = usePalette()
  return (
    <Field
      autoCorrect={false}
      minHeight={48}
      borderRadius={16}
      borderWidth={1}
      paddingHorizontal={16}
      fontSize={16}
      color="color"
      backgroundColor="surface"
      borderColor="line"
      placeholderTextColor={palette.muted as any}
      selectionColor={palette.accent as any}
      {...props}
    />
  )
}
