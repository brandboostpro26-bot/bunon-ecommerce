"use client";

import { useEffect, useRef } from "react";

export function AutoWhatsAppRedirect({ whatsappUrl }: { whatsappUrl: string }) {
  const triggered = useRef(false);

  useEffect(() => {
    if (triggered.current) return;
    triggered.current = true;
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  }, [whatsappUrl]);

  return null;
}
