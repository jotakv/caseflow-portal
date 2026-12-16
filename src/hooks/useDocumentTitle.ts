import { useEffect } from 'react'
import { pageTitle } from '../lib/format'

/** Recibe el nombre de página ya traducido; se actualiza también al cambiar de idioma. */
export function useDocumentTitle(page?: string) {
  useEffect(() => {
    document.title = pageTitle(page)
  }, [page])
}
