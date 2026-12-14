import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/react/daygrid'
import timeGridPlugin from '@fullcalendar/react/timegrid'
import interactionPlugin from '@fullcalendar/react/interaction'
import type { CalendarEvent } from '@/components/ui/Calendar'
import { useUiStore } from '@/lib/store/ui'
import { palettePrimary, SEMANTIC_COLORS } from '@/lib/theme'

const seed: CalendarEvent[] = [
  { id: 'f-1', title: 'Sprint planning', date: '2026-06-10', tone: 'primary' },
  { id: 'f-2', title: 'Release v1.1', date: '2026-06-15', tone: 'success' },
  { id: 'f-3', title: 'Design review', date: '2026-06-15', tone: 'warning' },
  { id: 'f-4', title: 'Team offsite', date: '2026-06-22', tone: 'info' },
]

export function FullCalendarView({ events = seed, onDateClick }: { events?: CalendarEvent[]; onDateClick?: (date: string) => void }) {
  const palette = useUiStore((state) => state.palette)
  return (
    <FullCalendar
      plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
      initialView="dayGridMonth"
      initialDate="2026-06-10"
      headerToolbar={{ left: 'prev,next today', center: 'title', right: 'dayGridMonth,timeGridWeek,timeGridDay' }}
      events={events.map((event) => ({ id: event.id, title: event.title, date: event.date, backgroundColor: event.tone === 'success' ? SEMANTIC_COLORS.success : event.tone === 'warning' ? SEMANTIC_COLORS.warning : event.tone === 'info' ? SEMANTIC_COLORS.info : palettePrimary(palette), borderColor: 'transparent' }))}
      dateClick={(info) => onDateClick?.(info.dateStr)}
      height="auto"
    />
  )
}
