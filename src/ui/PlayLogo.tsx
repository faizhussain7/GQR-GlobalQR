import Svg, { Path } from 'react-native-svg'

// The Google Play triangle, in its four colours.
export function PlayLogo({ size = 18 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path fill="#00C3FF" d="M3.2 2.3c-.2.2-.3.6-.3 1v17.4c0 .4.1.8.3 1L13 12z" />
      <Path fill="#00E676" d="M13 12l3.2-3.2L5 2.4c-.8-.5-1.4-.5-1.8-.1z" />
      <Path fill="#FF3D47" d="M13 12l-9.8 9.7c.4.4 1 .4 1.8-.1l11.2-6.4z" />
      <Path fill="#FFC400" d="M16.2 8.8L13 12l3.2 3.2 3.9-2.2c1.2-.7 1.2-1.3 0-2z" />
    </Svg>
  )
}
