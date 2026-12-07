import { File, Paths } from 'expo-file-system'
import * as Sharing from 'expo-sharing'

export async function shareFile(name: string, content: string, mimeType: string, encoding: 'utf8' | 'base64' = 'utf8') {
  const file = new File(Paths.cache, name)
  if (!file.exists) file.create()
  file.write(content, { encoding })
  await Sharing.shareAsync(file.uri, { mimeType })
}
