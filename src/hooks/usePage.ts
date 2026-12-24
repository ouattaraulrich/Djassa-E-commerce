import { useEffect } from 'react'
export function useTitle(title: string) {
  useEffect(() => { document.title = title === 'DJASSA' ? title : `${title}, DJASSA` }, [title])
}
