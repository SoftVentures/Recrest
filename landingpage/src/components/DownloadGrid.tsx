import { useOsDetect } from "../hooks/useOsDetect";
import { DownloadCard } from "./DownloadCard";

const ALL_OS = ["macos", "windows", "linux"] as const;

/**
 * All three platform cards. Prerendered in full (every download link is in the
 * HTML); after hydration the visitor's platform card gets highlighted.
 */
export function DownloadGrid() {
  const detectedOs = useOsDetect();

  return (
    <div className="download-grid">
      {ALL_OS.map((os) => (
        <DownloadCard key={os} os={os} highlighted={detectedOs === os} />
      ))}
    </div>
  );
}
