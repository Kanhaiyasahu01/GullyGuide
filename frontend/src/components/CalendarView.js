import { Calendar } from 'react-calendar';
import 'react-calendar/dist/Calendar.css';

const CalendarView = ({ events }) => {
  const tileContent = ({ date, view }) => {
    if (view === 'month') {
      const eventOnDate = events.find(e => new Date(e.date).toDateString() === date.toDateString());
      return eventOnDate ? <p>{eventOnDate.title}</p> : null;
    }
  };
  return <Calendar tileContent={tileContent} />;
};

export default CalendarView;