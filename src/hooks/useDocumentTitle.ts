import { useEffect } from 'react'
import { pageTitle } from '../lib/format'

export function useDocumentTitle(page?: string) {
  useEffect(() => {
    document.title = pageTitle(page)
  }, [page])
}
