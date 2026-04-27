import React, { useState, useEffect } from 'react';
import { Plus, X, TrendingUp } from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

/* ---------- TYPES ---------- */
type RepeatType = 'none' | 'day' | 'week' | 'month';

type Task = {
  id: number;
  name: string;
  date: string;
  time: string;
  repeat: RepeatType;
  completedDates: string[];
};

/* ---------- COMPONENT ---------- */
const App = () => {
  const [view, setView] = useState<'day' | 'week' | 'month'>('day');
  const [showPopup, setShowPopup] = useState(false);
  const [showProgress, setShowProgress] = useState(false);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [formData, setFormData] = useState<{
    date: string;
    time: string;
    name: string;
    repeat: RepeatType;
  }>({
    date: '',
    time: '',
    name: '',
    repeat: 'none',
  });

  /* ---------- LOGIC ---------- */
  const toggleTaskComplete = (id: number, dateStr: string) => {
    setTasks(tasks.map(task => {
      if (task.id === id) {
        const completedDates = task.completedDates || [];
        const isCompleted = completedDates.includes(dateStr);

        return {
          ...task,
          completedDates: isCompleted
            ? completedDates.filter(d => d !== dateStr)
            : [...completedDates, dateStr],
        };
      }
      return task;
    }));
  };

  const isTaskCompletedOnDate = (task: Task, dateStr: string) =>
    (task.completedDates || []).includes(dateStr);

  const getProgressData = () => {
    const data = [];
    const today = new Date();
    const days = view === 'month' ? 30 : 7;

    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];

      const dayTasks = tasks.filter(task => {
        const taskDate = new Date(task.date);
        const checkDate = new Date(dateStr);

        if (task.repeat === 'none') return task.date === dateStr;
        if (task.repeat === 'day') return true;
        if (task.repeat === 'week') {
          const start = new Date(taskDate);
          start.setDate(taskDate.getDate() - taskDate.getDay());
          const end = new Date(start);
          end.setDate(start.getDate() + 6);
          return checkDate >= start && checkDate <= end;
        }
        if (task.repeat === 'month') {
          return (
            taskDate.getMonth() === checkDate.getMonth() &&
            taskDate.getFullYear() === checkDate.getFullYear()
          );
        }
        return false;
      });

      const completed = dayTasks.filter(t =>
        isTaskCompletedOnDate(t, dateStr)
      ).length;

      data.push({
        date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        completionRate: dayTasks.length
          ? Math.round((completed / dayTasks.length) * 100)
          : 0,
        completed,
        total: dayTasks.length,
      });
    }

    return data;
  };

  const getOverallStats = () => {
    const progress = getProgressData();
    const totalTasks = progress.reduce((s, d) => s + d.total, 0);
    const totalCompleted = progress.reduce((s, d) => s + d.completed, 0);
    const avgCompletion = totalTasks
      ? Math.round((totalCompleted / totalTasks) * 100)
      : 0;
    return { totalTasks, totalCompleted, avgCompletion };
  };

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    setFormData(prev => ({ ...prev, date: today }));
  }, []);

  const hours = Array.from({ length: 16 }, (_, i) => i + 9);

  const handleCreate = () => {
    setShowPopup(true);
    const today = new Date().toISOString().split('T')[0];
    setFormData({ date: today, time: '09:00', name: '', repeat: 'none' });
  };

  const handleAdd = () => {
    if (!formData.name || !formData.date || !formData.time) return;

    setTasks([
      ...tasks,
      { id: Date.now(), ...formData, completedDates: [] },
    ]);

    setShowPopup(false);
    setFormData({ date: '', time: '', name: '', repeat: 'none' });
  };

  const deleteTask = (id: number) =>
    setTasks(tasks.filter(t => t.id !== id));

  const formatHour = (hour: number) =>
    hour === 0 ? '12 AM' : hour === 12 ? '12 PM' : hour > 12 ? `${hour - 12} PM` : `${hour} AM`;

  const getTasksForTimeSlot = (hour: number, date: Date) => {
    const hourStr = hour.toString().padStart(2, '0');
    const dateStr = date.toISOString().split('T')[0];

    return tasks.filter(task => {
      const taskHour = task.time.split(':')[0];
      const taskDateObj = new Date(task.date);

      if (taskHour !== hourStr) return false;

      if (task.repeat === 'none') return task.date === dateStr;
      if (task.repeat === 'week') {
        const start = new Date(taskDateObj);
        start.setDate(taskDateObj.getDate() - taskDateObj.getDay());
        const end = new Date(start);
        end.setDate(start.getDate() + 6);
        return date >= start && date <= end;
      }
      if (task.repeat === 'month') {
        return taskDateObj.getMonth() === date.getMonth() &&
               taskDateObj.getFullYear() === date.getFullYear();
      }
      return false;
    });
  };

  const getWeekDates = () => {
    const curr = new Date(currentDate);
    const first = curr.getDate() - curr.getDay();
    return Array.from({ length: 7 }, (_, i) => {
      const date = new Date(curr);
      date.setDate(first + i);
      return date;
    });
  };

  const getMonthDates = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const dates: (Date | null)[] = [];

    const startDay = firstDay.getDay();
    for (let i = 0; i < startDay; i++) dates.push(null);

    for (let i = 1; i <= lastDay.getDate(); i++) dates.push(new Date(year, month, i));

    return dates;
  };

  const navigateDate = (direction: number) => {
    const newDate = new Date(currentDate);
    if (view === 'day') newDate.setDate(newDate.getDate() + direction);
    else if (view === 'week') newDate.setDate(newDate.getDate() + direction * 7);
    else newDate.setMonth(newDate.getMonth() + direction);
    setCurrentDate(newDate);
  };

  return (
    <div className="flex h-screen bg-white">
      {/* MAIN JSX HERE */}
      {/* Keep all JSX exactly the same as your original code */}
    </div>
  );
};

export default App;
