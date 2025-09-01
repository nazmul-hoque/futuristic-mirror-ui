import { useState, useEffect } from 'react';
import { ScheduleItem } from '../types';
import { STORAGE_KEYS } from '../constants';

export const useSchedule = () => {
  const [schedule, setSchedule] = useState<ScheduleItem[]>([
    { id: '1', time: '9:00 AM', task: 'Morning Meditation', color: 'bg-purple-500' },
    { id: '2', time: '10:30 AM', task: 'Team Meeting', color: 'bg-blue-500' },
    { id: '3', time: '2:00 PM', task: 'Workout Session', color: 'bg-red-500' },
    { id: '4', time: '4:00 PM', task: 'Project Review', color: 'bg-yellow-500' },
    { id: '5', time: '7:00 PM', task: 'Dinner with Family', color: 'bg-green-500' }
  ]);

  const [editingScheduleItem, setEditingScheduleItem] = useState<ScheduleItem | null>(null);
  const [showScheduleForm, setShowScheduleForm] = useState<boolean>(false);

  // Load saved schedule from localStorage
  useEffect(() => {
    const savedSchedule = localStorage.getItem(STORAGE_KEYS.SCHEDULE);
    if (savedSchedule) {
      try {
        setSchedule(JSON.parse(savedSchedule));
      } catch (e) {
        console.error('Failed to parse saved schedule:', e);
      }
    }
  }, []);

  // Save schedule to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SCHEDULE, JSON.stringify(schedule));
  }, [schedule]);

  const addScheduleItem = (item: Omit<ScheduleItem, 'id'>) => {
    const newItem = {
      ...item,
      id: Date.now().toString(),
    };
    setSchedule([...schedule, newItem]);
    setShowScheduleForm(false);
  };

  const updateScheduleItem = (item: ScheduleItem) => {
    setSchedule(schedule.map(s => s.id === item.id ? item : s));
    setEditingScheduleItem(null);
    setShowScheduleForm(false);
  };

  const deleteScheduleItem = (id: string) => {
    setSchedule(schedule.filter(item => item.id !== id));
  };

  const toggleScheduleItemCompletion = (id: string) => {
    setSchedule(schedule.map(item => 
      item.id === id ? { ...item, isCompleted: !item.isCompleted } : item
    ));
  };

  const startEditingScheduleItem = (item: ScheduleItem) => {
    setEditingScheduleItem(item);
    setShowScheduleForm(true);
  };

  const cancelEditingScheduleItem = () => {
    setEditingScheduleItem(null);
    setShowScheduleForm(false);
  };

  return {
    schedule,
    editingScheduleItem,
    showScheduleForm,
    setShowScheduleForm,
    addScheduleItem,
    updateScheduleItem,
    deleteScheduleItem,
    toggleScheduleItemCompletion,
    startEditingScheduleItem,
    cancelEditingScheduleItem,
  };
};
