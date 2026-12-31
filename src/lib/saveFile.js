import { Capacitor } from '@capacitor/core'
import { Directory, Encoding, Filesystem } from '@capacitor/filesystem'
import { Share } from '@capacitor/share'

// Sur Android, la WebView ne sait pas télécharger un fichier : on l'écrit puis on ouvre
// le menu de partage (Drive, Fichiers, mail...). Renvoie false si l'utilisateur annule.
export const saveTextFile = async (name, text) => {
  if (Capacitor.isNativePlatform()) {
    const { uri } = await Filesystem.writeFile({
      path: name,
      data: text,
      directory: Directory.Cache,
      encoding: Encoding.UTF8,
    })
    try {
      await Share.share({ title: name, files: [uri] })
      return true
    } catch (error) {
      if (/cancel/i.test(error?.message ?? '')) return false
      throw error
    }
  }
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
  return true
}
