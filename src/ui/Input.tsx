import { TextInput, type TextInputProps } from 'react-native'
import { usePalette } from './palette'

export function Input({ style, ...props }: TextInputProps) {
  const palette = usePalette()
  return (
    <TextInput
      placeholderTextColor={palette.muted}
      autoCorrect={false}
      {...props}
      style={[
        {
          minHeight: 48,
          borderRadius: 16,
          borderWidth: 1,
          paddingHorizontal: 16,
          fontSize: 16,
          color: palette.color,
          backgroundColor: palette.surface,
          borderColor: palette.line,
        },
        style,
      ]}
    />
  )
}
