// Sample company holidays for demonstration only — not an official holiday calendar.
export const SAMPLE_HOLIDAYS = [
  { date: '2026-01-01', name: "New Year's Day", kind: 'Public' },
  { date: '2026-01-26', name: 'Republic Day', kind: 'Public' },
  { date: '2026-03-04', name: 'Holi', kind: 'Festival' },
  { date: '2026-04-03', name: 'Good Friday', kind: 'Public' },
  { date: '2026-05-01', name: 'Labour Day', kind: 'Public' },
  { date: '2026-08-15', name: 'Independence Day', kind: 'Public' },
  { date: '2026-09-14', name: 'Ganesh Chaturthi', kind: 'Festival' },
  { date: '2026-10-02', name: 'Gandhi Jayanti', kind: 'Public' },
  { date: '2026-10-20', name: 'Dussehra', kind: 'Festival' },
  { date: '2026-11-09', name: 'Diwali', kind: 'Festival' },
  { date: '2026-11-10', name: 'Diwali Holiday', kind: 'Company' },
  { date: '2026-12-24', name: 'Christmas Eve (half day)', kind: 'Company' },
  { date: '2026-12-25', name: 'Christmas Day', kind: 'Public' },
  { date: '2026-12-31', name: 'Year-End Shutdown', kind: 'Company' },
  { date: '2027-01-01', name: "New Year's Day", kind: 'Public' },
  { date: '2027-01-26', name: 'Republic Day', kind: 'Public' },
  { date: '2027-03-22', name: 'Holi', kind: 'Festival' },
]

export const HOLIDAYS_BY_DATE = Object.fromEntries(SAMPLE_HOLIDAYS.map((h) => [h.date, h]))
