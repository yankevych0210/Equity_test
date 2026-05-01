import React, { useState, useMemo } from 'react';
import { TimeSlot } from '../TimeSlot/TimeSlot';
import { useGetTasksQuery, useUpdateTaskMutation } from '../../store/apiSlice';
import type { Slot } from '../../types';
import { css } from '../../../styled-system/css';
import { DndContext, pointerWithin, useSensor, useSensors, PointerSensor } from '@dnd-kit/core';
import type { DragEndEvent } from '@dnd-kit/core';
import { useToast } from '../Toast/ToastContext';

type Interval = 15 | 30 | 60;

export const CalendarGrid: React.FC = () => {
  const { data: tasks = [], isLoading } = useGetTasksQuery();
  const [updateTask] = useUpdateTaskMutation();
  const { showToast } = useToast();
  const [intervalStep, setIntervalStep] = useState<Interval>(60);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    })
  );

  const slots = useMemo(() => {
    const generatedSlots: Slot[] = [];
    const startHour = 8;
    const endHour = 20;
    let currentTotalMinutes = startHour * 60;
    const endTotalMinutes = endHour * 60;

    while (currentTotalMinutes < endTotalMinutes) {
      const h1 = Math.floor(currentTotalMinutes / 60).toString().padStart(2, '0');
      const m1 = (currentTotalMinutes % 60).toString().padStart(2, '0');
      const startTime = `${h1}:${m1}`;

      const nextTotalMinutes = currentTotalMinutes + intervalStep;
      const h2 = Math.floor(nextTotalMinutes / 60).toString().padStart(2, '0');
      const m2 = (nextTotalMinutes % 60).toString().padStart(2, '0');
      const endTime = `${h2}:${m2}`;

      generatedSlots.push({ id: startTime, startTime, endTime });
      currentTotalMinutes = nextTotalMinutes;
    }
    return generatedSlots;
  }, [intervalStep]);

  const isTaskInSlot = (taskSlotId: string, slotId: string, interval: number) => {
    const [tH, tM] = taskSlotId.split(':').map(Number);
    const [sH, sM] = slotId.split(':').map(Number);
    const taskMinutes = tH * 60 + tM;
    const slotStartMinutes = sH * 60 + sM;
    const slotEndMinutes = slotStartMinutes + interval;

    return taskMinutes >= slotStartMinutes && taskMinutes < slotEndMinutes;
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;
    
    const taskId = active.id as string;
    const targetSlotId = over.id as string;
    
    const task = tasks.find(t => t.id === taskId);
    if (task && task.slotId !== targetSlotId) {
      try {
        await updateTask({ id: taskId, changes: { slotId: targetSlotId } }).unwrap();
      } catch (error: unknown) {
        if (typeof error === 'object' && error !== null && 'data' in error) {
          const errData = (error as { data?: { message?: string } }).data;
          if (errData?.message) {
            showToast(errData.message, 'error');
            return;
          }
        }
        showToast('Failed to move task', 'error');
      }
    }
  };

  if (isLoading) {
    return <div className={css({ textAlign: 'center', padding: '48px', color: '#6b7280' })}>Loading tasks...</div>;
  }

  return (
    <DndContext sensors={sensors} onDragEnd={handleDragEnd} collisionDetection={pointerWithin}>
      <div className={css({
        maxWidth: '800px',
        margin: '0 auto',
        background: '#ffffff',
        borderRadius: { base: '8px', sm: '16px' },
        boxShadow: '0 10px 30px rgba(0, 0, 0, 0.05)',
        overflow: 'hidden',
        border: '1px solid #e5e7eb'
      })}>
        <div className={css({ 
          padding: { base: '16px', sm: '24px' }, 
          background: '#f9fafb', 
          borderBottom: '1px solid #e5e7eb', 
          display: 'flex', 
          flexWrap: 'wrap',
          gap: '16px',
          justifyContent: 'space-between', 
          alignItems: 'center' 
        })}>
          <div>
            <h2 className={css({ margin: 0, fontSize: { base: '1.25rem', sm: '1.5rem' }, color: '#111827', fontWeight: 600 })}>Daily Schedule</h2>
            <p className={css({ margin: '4px 0 0', color: '#6b7280', fontSize: '0.875rem' })}>Today</p>
          </div>
          <div className={css({ display: 'flex', gap: '8px', background: '#e5e7eb', padding: '4px', borderRadius: '8px' })}>
            {[15, 30, 60].map((val) => (
              <button
                key={val}
                onClick={() => setIntervalStep(val as Interval)}
                className={css({
                  padding: '6px 12px',
                  borderRadius: '6px',
                  fontSize: '0.875rem',
                  fontWeight: 500,
                  border: 'none',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  backgroundColor: intervalStep === val ? '#ffffff' : 'transparent',
                  color: intervalStep === val ? '#111827' : '#6b7280',
                  boxShadow: intervalStep === val ? '0 1px 2px rgba(0,0,0,0.05)' : 'none',
                })}
              >
                {val}m
              </button>
            ))}
          </div>
        </div>
        <div className={css({ display: 'flex', flexDirection: 'column' })}>
          {slots.map(slot => (
            <TimeSlot 
              key={slot.id} 
              slot={slot} 
              tasks={tasks.filter(t => isTaskInSlot(t.slotId, slot.id, intervalStep))} 
            />
          ))}
        </div>
      </div>
    </DndContext>
  );
};
