export function postGroup(value: string, today = new Date()) {
  const date = new Date(value);
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  if (date.toDateString() === today.toDateString()) return "Today";
  if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
  const monday = (day: Date) => new Date(day.getFullYear(), day.getMonth(), day.getDate() - ((day.getDay() + 6) % 7));
  const start = monday(date);
  const thisWeek = monday(today);
  if (+start === +thisWeek) return "This Week";
  const lastWeek = new Date(thisWeek);
  lastWeek.setDate(lastWeek.getDate() - 7);
  if (+start === +lastWeek) return "Last Week";
  const end = new Date(start);
  end.setDate(end.getDate() + 6);
  const short = (day: Date) => day.toLocaleDateString("en-US", { month: "numeric", day: "numeric" });
  return `Week ${short(start)} - ${short(end)} (${end.getFullYear()})`;
}

export function postGroupLabel(group: string) {
  return group.replace(/ \(\d{4}\)$/, "");
}
