import React, { useState } from 'react';
import type { Task, TaskStatus } from '../../types';
import { useDynamicTime } from '../../hooks/useDynamicTime';
import { useUpdateTaskMutation, useDeleteTaskMutation } from '../../store/apiSlice';
import { Trash2, Play, CheckCircle, Clock } from 'lucide-react';
import { useToast } from '../Toast/ToastContext';
import { css, cva } from '../../../styled-system/css';
import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { motion } from 'framer-motion';

const taskCardRecipe = cva({
  base: {
    background: 'white',
    borderRadius: '8px',
    padding: { base: '12px', sm: '12px 16px' },
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
    borderLeft: '4px solid transparent',
    transition: 'all 0.2s ease',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    _hover: {
      '& .actions': { opacity: 1 }
    }
  },
  variants: {
    status: {
      pending: { borderLeftColor: '#d1d5db' },
      active: { borderLeftColor: '#3b82f6', background: '#eff6ff' },
      done: { borderLeftColor: '#10b981', background: '#f0fdf4', opacity: 0.8 }
    }
  }
});

const titleRecipe = cva({
  base: { fontWeight: 500, cursor: 'text', fontSize: '0.95rem', wordBreak: 'break-word' },
  variants: {
    status: {
      pending: { color: '#111827' },
      active: { color: '#111827' },
      done: { textDecoration: 'line-through', color: '#6b7280' }
    }
  }
});

const timeDisplayRecipe = cva({
  base: { fontSize: '0.75rem', padding: '4px 8px', borderRadius: '12px', fontWeight: 500 },
  variants: {
    status: {
      pending: { background: '#f3f4f6', color: '#6b7280' },
      active: { background: '#dbeafe', color: '#1d4ed8' },
      done: { background: '#d1fae5', color: '#047857' }
    }
  }
});

interface TaskCardProps {
  task: Task;
}

export const TaskCard: React.FC<TaskCardProps> = ({ task }) => {
  const timeDisplay = useDynamicTime(task);
  const [updateTask] = useUpdateTaskMutation();
  const [deleteTask] = useDeleteTaskMutation();
  const { showToast } = useToast();
  
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(task.title);

  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: task.id,
    data: task,
  });

  const style = {
    transform: CSS.Translate.toString(transform),
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 100 : 1,
    position: isDragging ? 'relative' as const : 'static' as const,
  };

  const handleStatusChange = async (newStatus: TaskStatus) => {
    try {
      await updateTask({ id: task.id, changes: { status: newStatus } }).unwrap();
    } catch (error: unknown) {
      if (typeof error === 'object' && error !== null && 'data' in error) {
        const errData = (error as { data?: { message?: string } }).data;
        if (errData?.message) {
          showToast(errData.message, 'error');
          return;
        }
      }
      showToast('Failed to update task', 'error');
    }
  };

  const handleDelete = async () => {
    try {
      await deleteTask(task.id).unwrap();
      showToast('Task deleted', 'success');
    } catch {
      showToast('Failed to delete task', 'error');
    }
  };

  const handleTitleSubmit = async () => {
    if (title !== task.title) {
      try {
        await updateTask({ id: task.id, changes: { title } }).unwrap();
      } catch {
        showToast('Failed to update title', 'error');
      }
    }
    setIsEditing(false);
  };

  const getStatusIcon = () => {
    switch (task.status) {
      case 'pending': return <Clock size={16} className={css({ color: '#6b7280' })} />;
      case 'active': return <Play size={16} className={css({ color: '#3b82f6' })} />;
      case 'done': return <CheckCircle size={16} className={css({ color: '#10b981' })} />;
    }
  };

  return (
    <motion.div 
      ref={setNodeRef} 
      style={style} 
      className={taskCardRecipe({ status: task.status })}
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9 }}
      layout
    >
      <div className={css({ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' })}>
        <div 
          {...listeners} 
          {...attributes} 
          className={css({ cursor: isDragging ? 'grabbing' : 'grab', display: 'flex', alignItems: 'center', gap: '8px', flex: 1, minWidth: '150px' })}
        >
          {getStatusIcon()}
          {isEditing ? (
            <input
              autoFocus
              className={css({
                border: '1px solid #d1d5db',
                borderRadius: '4px',
                padding: '4px 8px',
                fontSize: '0.95rem',
                fontFamily: 'inherit',
                flex: 1,
                maxWidth: '100%'
              })}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onBlur={handleTitleSubmit}
              onKeyDown={(e) => e.key === 'Enter' && handleTitleSubmit()}
              onPointerDown={(e) => e.stopPropagation()}
            />
          ) : (
            <span className={titleRecipe({ status: task.status })} onDoubleClick={() => setIsEditing(true)}>
              {task.title}
            </span>
          )}
        </div>
        <div className={`actions ${css({ display: 'flex', gap: '4px', opacity: { base: 1, sm: 0 }, transition: 'opacity 0.2s', alignSelf: 'center' })}`}>
          {task.status === 'pending' && (
            <button aria-label="Start Task" onClick={() => handleStatusChange('active')} className={css({ background: 'transparent', border: 'none', cursor: 'pointer', padding: '6px', borderRadius: '4px', color: '#6b7280', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background-color 0.2s, color 0.2s', _hover: { background: '#e5e7eb', color: '#111827' } })} title="Start Task">
              <Play size={16} />
            </button>
          )}
          {task.status === 'active' && (
            <button aria-label="Mark Done" onClick={() => handleStatusChange('done')} className={css({ background: 'transparent', border: 'none', cursor: 'pointer', padding: '6px', borderRadius: '4px', color: '#6b7280', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background-color 0.2s, color 0.2s', _hover: { background: '#e5e7eb', color: '#111827' } })} title="Mark Done">
              <CheckCircle size={16} />
            </button>
          )}
          {task.status === 'done' && (
            <button aria-label="Reopen Task" onClick={() => handleStatusChange('pending')} className={css({ background: 'transparent', border: 'none', cursor: 'pointer', padding: '6px', borderRadius: '4px', color: '#6b7280', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background-color 0.2s, color 0.2s', _hover: { background: '#e5e7eb', color: '#111827' } })} title="Reopen Task">
              <Clock size={16} />
            </button>
          )}
          <button aria-label="Delete Task" onClick={handleDelete} className={css({ background: 'transparent', border: 'none', cursor: 'pointer', padding: '6px', borderRadius: '4px', color: '#6b7280', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'background-color 0.2s, color 0.2s', _hover: { background: '#fee2e2', color: '#ef4444' } })} title="Delete Task">
            <Trash2 size={16} />
          </button>
        </div>
      </div>
      <div className={css({ display: 'flex', justifyContent: 'flex-start' })}>
        <span className={timeDisplayRecipe({ status: task.status })}>{timeDisplay}</span>
      </div>
    </motion.div>
  );
};
