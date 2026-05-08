export function StatsCard({ title, value, icon, color = 'blue' }) {
  const bgColor = `bg-${color}-100`;
  const textColor = `text-${color}-600`;
  const borderColor = `border-${color}-200`;

  return (
    <div className={`${bgColor} ${borderColor} border rounded-lg p-6`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-600 text-sm font-medium">{title}</p>
          <p className={`${textColor} text-3xl font-bold mt-2`}>{value}</p>
        </div>
        <div className={`${textColor} text-4xl`}>{icon}</div>
      </div>
    </div>
  );
}
