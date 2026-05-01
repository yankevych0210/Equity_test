import React, { useState, useRef, useEffect } from 'react';
import type { Slot, Task } from '../../types';
import { TaskCard } from '../TaskCard/TaskCard';
import { useAddTaskMutation } from '../../store/apiSlice';
import { Plus } from 'lucide-react';
import { useToast } from '../Toast/ToastContext';
import { css } from '../../../styled-system/css';
import { useDroppable } from '@dnd-kit/core';
import { AnimatePresence } from 'framer-motion';

interface TimeSlotProps {
  slot: Slot;
  tasks: Task[];
}

export const TimeSlot: React.FC<TimeSlotProps> = ({ slot, tasks }) => {
  const [addTask] = useAddTaskMutation();
  const { showToast } = useToast();
  const [isHovered, setIsHovered] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const { isOver, setNodeRef } = useDroppable({
    id: slot.id,
  });

  useEffect(() => {
    if (isCreating && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isCreating]);

  const handleSubmit = async () => {
    if (!newTaskTitle.trim()) {
      setIsCreating(false);
      setNewTaskTitle('');
      return;
    }
    
    try {
      await addTask({
        title: newTaskTitle.trim(),
        status: 'pending',
        slotId: slot.id,
      }).unwrap();
      showToast('Task added successfully', 'success');
    } catch {
      showToast('Failed to add task', 'error');
    } finally {
      setIsCreating(false);
      setNewTaskTitle('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSubmit();
    } else if (e.key === 'Escape') {
      setIsCreating(false);
      setNewTaskTitle('');
    }
  };

  return (
    <div 
      ref={setNodeRef}
      className={css({
        display: 'flex',
        minHeight: { base: '60px', sm: '80px' },
        borderBottom: '1px solid #e5e7eb',
        backgroundColor: isOver ? '#f0fdf4' : '#ffffff',
        transition: 'background-color 0.2s',
        _hover: { backgroundColor: isOver ? '#f0fdf4' : '#f9fafb' }
      })}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className={css({
        width: { base: '60px', sm: '80px' },
        padding: { base: '12px 8px', sm: '16px' },
        borderRight: '1px solid #e5e7eb',
        display: 'flex',
        justifyContent: 'flex-end',
        alignItems: 'flex-start'
      })}>
        <span className={css({ color: '#6b7280', fontSize: '0.875rem', fontWeight: 500 })}>
          {slot.startTime}
        </span>
      </div>
      <div className={css({
        flex: 1,
        padding: { base: '8px', sm: '12px' },
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
        position: 'relative'
      })}>
        <AnimatePresence>
          {tasks.map(task => (
            <TaskCard key={task.id} task={task} />
          ))}
        </AnimatePresence>
        
        {isCreating ? (
          <div className={css({
             background: 'white',
             borderRadius: '8px',
             padding: '12px 16px',
             boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
             borderLeft: '4px solid #d1d5db',
             display: 'flex'
          })}>
            <input
              ref={inputRef}
              className={css({
                border: '1px solid #d1d5db',
                borderRadius: '4px',
                padding: '4px 8px',
                fontSize: '0.95rem',
                fontFamily: 'inherit',
                flex: 1
              })}
              placeholder="Task title..."
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              onBlur={handleSubmit}
              onKeyDown={handleKeyDown}
            />
          </div>
        ) : (
          tasks.length === 0 && (
            <button 
              className={css({
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                padding: '8px',
                border: '1px dashed #d1d5db',
                borderRadius: '8px',
                background: 'transparent',
                color: '#6b7280',
                fontSize: '0.875rem',
                cursor: 'pointer',
                transition: 'all 0.2s',
                opacity: { base: 1, sm: isHovered ? 1 : 0 },
                _hover: { background: '#f3f4f6', color: '#374151', borderColor: '#9ca3af' }
              })}
              onClick={() => setIsCreating(true)}
            >
              <Plus size={16} /> Add Task
            </button>
          )
        )}
      </div>
    </div>
  );
};
