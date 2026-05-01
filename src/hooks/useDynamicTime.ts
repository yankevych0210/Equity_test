import { useState, useEffect } from 'react';
import { formatDistanceToNowStrict, format } from 'date-fns';
import type { Task } from '../types';

export const useDynamicTime = (task: Task) => {
  const [timeDisplay, setTimeDisplay] = useState('');

  useEffect(() => {
    const calculateTime = () => {
      if (task.status === 'pending') {
        const slotDate = new Date();
        const [hours, minutes] = task.slotId.split(':');
        slotDate.setHours(parseInt(hours, 10), parseInt(minutes, 10), 0, 0);
        
        if (slotDate < new Date()) {
          setTimeDisplay('Overdue');
        } else {
          setTimeDisplay(`Starts in ${formatDistanceToNowStrict(slotDate)}`);
        }
      } else if (task.status === 'active' && task.startTime) {
        setTimeDisplay(`Active for ${formatDistanceToNowStrict(new Date(task.startTime))}`);
      } else if (task.status === 'done' && task.completedTime) {
        setTimeDisplay(`Completed at ${format(new Date(task.completedTime), 'HH:mm')}`);
      }
    };

    calculateTime();

    if (task.status !== 'done') {
      const interval = setInterval(calculateTime, 60000);
      return () => clearInterval(interval);
    }
  }, [task]);

  return timeDisplay;
};
