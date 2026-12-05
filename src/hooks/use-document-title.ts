import { useEffect } from "react";

export function useDocumentTitle(title: string) {
  useEffect(() => {
    document.title = title ? `${title} — Quitly` : "Quitly — Short links without the noise";
  }, [title]);
}
