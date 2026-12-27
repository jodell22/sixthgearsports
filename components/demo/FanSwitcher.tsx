import Link from "next/link";

export function FanSwitcher() {
  return (
    <div className="fan-switch">
      <span>Fan View · Riverside High</span>
      <Link href="/demo/admin">Open AD Admin →</Link>
    </div>
  );
}
