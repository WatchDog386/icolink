import { useEffect, useState } from "react";
import QRCode from "qrcode";

/**
 * Renders a QR code entirely in the browser.
 *
 * Deliberately not a third-party image service: the value encoded here is the
 * TOTP provisioning URI, which contains the shared secret. Handing that to
 * someone else's server would leak the second factor.
 */
export function QrCode({
  value,
  size = 180,
  alt = "QR code",
}: {
  value: string;
  size?: number;
  alt?: string;
}) {
  const [dataUrl, setDataUrl] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setFailed(false);

    QRCode.toDataURL(value, {
      width: size,
      margin: 1,
      errorCorrectionLevel: "M",
      color: { dark: "#011b33", light: "#ffffff" },
    })
      .then((url) => {
        if (!cancelled) setDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });

    return () => {
      cancelled = true;
    };
  }, [value, size]);

  if (failed) {
    return (
      <div
        style={{ width: size, height: size }}
        className="grid place-items-center rounded-md bg-gray-50 px-3 text-center text-xs text-gray-500"
      >
        Couldn&apos;t draw the QR code — use the setup key below instead.
      </div>
    );
  }

  if (!dataUrl) {
    return (
      <div
        style={{ width: size, height: size }}
        className="animate-pulse rounded-md bg-gray-100"
        aria-hidden
      />
    );
  }

  return <img src={dataUrl} width={size} height={size} alt={alt} />;
}
