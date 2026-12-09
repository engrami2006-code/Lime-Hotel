import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Reservation, Room } from '../types/hotel';
import { addDaysIso, getAvailableUnitsForRoom, getTodayIso } from '../utils/bookingEngine';

interface AvailabilityCalendarProps {
  room: Room;
  reservations: Reservation[];
  selectedCheckIn: string;
  selectedCheckOut: string;
  onSelectRange: (checkIn: string, checkOut: string) => void;
}

export const AvailabilityCalendar: React.FC<AvailabilityCalendarProps> = ({
  room,
  reservations,
  selectedCheckIn,
  selectedCheckOut,
  onSelectRange,
}) => {
  const todayIso = getTodayIso();
  const [viewYear, setViewYear] = useState(() => Number(todayIso.slice(0, 4)));
  const [viewMonth, setViewMonth] = useState(() => Number(todayIso.slice(5, 7)) - 1); // 0-indexed
  const [anchorDate, setAnchorDate] = useState<string | null>(null);

  const monthLabel = useMemo(() => {
    const d = new Date(Date.UTC(viewYear, viewMonth, 1));
    return d.toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  }, [viewYear, viewMonth]);

  const calendarDays = useMemo(() => {
    const firstDay = new Date(Date.UTC(viewYear, viewMonth, 1));
    const startWeekday = firstDay.getUTCDay(); // 0..6
    const daysInMonth = new Date(Date.UTC(viewYear, viewMonth + 1, 0)).getUTCDate();

    const cells: Array<{ iso: string | null; dayNum: number | null }> = [];
    for (let i = 0; i < startWeekday; i++) {
      cells.push({ iso: null, dayNum: null });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const mStr = String(viewMonth + 1).padStart(2, '0');
      const dStr = String(d).padStart(2, '0');
      cells.push({ iso: `${viewYear}-${mStr}-${dStr}`, dayNum: d });
    }
    return cells;
  }, [viewYear, viewMonth]);

  const shiftMonth = (delta: number) => {
    const next = new Date(Date.UTC(viewYear, viewMonth + delta, 1));
    setViewYear(next.getUTCFullYear());
    setViewMonth(next.getUTCMonth());
  };

  const handleDayClick = (iso: string, isAvailable: boolean) => {
    if (!isAvailable || iso < todayIso) return;
    if (!anchorDate || iso <= anchorDate) {
      setAnchorDate(iso);
      onSelectRange(iso, addDaysIso(iso, 1));
    } else {
      onSelectRange(anchorDate, iso);
      setAnchorDate(null);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-[#E6E1D6] p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-serif text-xl font-semibold text-[#143024]">
            Availability Calendar
          </h3>
          <p className="text-xs text-[#5A605C]">
            Select check-in and check-out dates directly below
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            aria-label="Previous month"
            onClick={() => shiftMonth(-1)}
            className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-[#DCD6C8] text-[#143024] hover:bg-[#EFECE4] transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-sm font-medium text-[#143024] px-2 min-w-[130px] text-center">
            {monthLabel}
          </span>
          <button
            type="button"
            aria-label="Next month"
            onClick={() => shiftMonth(1)}
            className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-[#DCD6C8] text-[#143024] hover:bg-[#EFECE4] transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-medium text-[#5A605C] mb-2">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
          <div key={day} className="py-1">
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {calendarDays.map((cell, idx) => {
          if (!cell.iso || cell.dayNum === null) {
            return <div key={`empty-${idx}`} className="h-10" />;
          }
          const iso = cell.iso;
          const isPast = iso < todayIso;
          const units = isPast
            ? 0
            : getAvailableUnitsForRoom(room, reservations, iso, addDaysIso(iso, 1));
          const isAvailable = !isPast && units > 0;
          const isStart = iso === selectedCheckIn;
          const isEnd = iso === selectedCheckOut;
          const isInRange =
            selectedCheckIn &&
            selectedCheckOut &&
            iso > selectedCheckIn &&
            iso < selectedCheckOut;

          return (
            <button
              key={iso}
              type="button"
              disabled={!isAvailable}
              onClick={() => handleDayClick(iso, isAvailable)}
              aria-label={`${iso} ${isAvailable ? `${units} rooms available` : 'unavailable'}`}
              className={`h-10 rounded-lg text-xs font-medium tabular-nums transition-colors flex flex-col items-center justify-center ${
                isStart || isEnd
                  ? 'bg-[#143024] text-[#FAF8F4]'
                  : isInRange
                    ? 'bg-[#E8F1DA] text-[#143024]'
                    : isAvailable
                      ? 'bg-[#FAF8F4] text-[#1E211F] hover:bg-[#EFECE4] cursor-pointer'
                      : 'text-[#B2B7B3] line-through cursor-not-allowed'
              }`}
            >
              <span>{cell.dayNum}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-4 pt-3 border-t border-[#EFECE4] flex flex-wrap items-center gap-5 text-xs text-[#5A605C]">
        <span className="flex items-center gap-2">
          <span className="w-3 h-3 rounded bg-[#143024] inline-block" aria-hidden="true" />
          Selected Dates
        </span>
        <span className="flex items-center gap-2">
          <span className="w-3 h-3 rounded bg-[#E8F1DA] inline-block" aria-hidden="true" />
          Stay Span
        </span>
        <span className="flex items-center gap-2">
          <span className="w-3 h-3 rounded bg-[#FAF8F4] border border-[#DCD6C8] inline-block" aria-hidden="true" />
          Available
        </span>
      </div>
    </div>
  );
};
