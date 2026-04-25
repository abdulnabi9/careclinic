export default function StatCard({ label, value, tone = "slate" }) {
  const tones = {
    slate: "border-gray-200 bg-white text-slate-800",
    green: "border-green-100 bg-green-50 text-green-800",
    blue: "border-blue-100 bg-blue-50 text-blue-800",
  };

  return (
    <div className={`rounded-lg border p-4 ${tones[tone] ?? tones.slate}`}>
      <p className="mb-1 text-sm text-gray-500">{label}</p>
      <p className="text-3xl font-bold">{value}</p>
    </div>
  );
}
