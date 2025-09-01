import React, { useState, useEffect } from 'react';
import { Calendar, Clock, Plus, Edit, Trash2, CheckCircle } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { ScheduleItem } from '../types';

interface CalendarWidgetProps {
  schedule: ScheduleItem[];
  onToggleCompletion: (id: string) => void;
  onStartEditing: (item: ScheduleItem) => void;
  onDelete: (id: string) => void;
  onShowForm: () => void;
  showScheduleForm: boolean;
  editingItem: ScheduleItem | null;
  onSubmitSchedule: (e: React.FormEvent<HTMLFormElement>) => void;
  onCancelEdit: () => void;
}

const CalendarWidget: React.FC<CalendarWidgetProps> = ({
  schedule,
  onToggleCompletion,
  onStartEditing,
  onDelete,
  onShowForm,
  showScheduleForm,
  editingItem,
  onSubmitSchedule,
  onCancelEdit,
}) => {
  const [currentDate, setCurrentDate] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentDate(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  const getGreeting = () => {
    const hour = currentDate.getHours();
    if (hour < 12) return 'Good morning!';
    if (hour < 18) return 'Good afternoon!';
    return 'Good evening!';
  };

  const handleKeyPress = (event: React.KeyboardEvent, action: () => void) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      action();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900 text-white p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-2">{getGreeting()}</h1>
          <p className="text-xl text-blue-200 mb-1">{formatDate(currentDate)}</p>
          <div className="flex items-center justify-center space-x-2 text-lg text-blue-300">
            <Clock className="h-5 w-5" />
            <span>{formatTime(currentDate)}</span>
          </div>
        </div>

        {/* Today's Schedule */}
        <Card className="bg-white/10 backdrop-blur-sm border-white/20 mb-6">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Calendar className="h-6 w-6 text-blue-400" />
              <span>Today&apos;s Schedule</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {schedule.length === 0 ? (
              <p className="text-center text-gray-300 py-8">
                No tasks scheduled for today. Click the button below to add one!
              </p>
            ) : (
              <div className="space-y-3">
                {schedule.map((item) => (
                  <div
                    key={item.id}
                    className={`p-4 rounded-lg border transition-all duration-200 ${
                      item.isCompleted
                        ? 'bg-green-500/20 border-green-400/30'
                        : 'bg-white/5 border-white/20 hover:bg-white/10'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <button
                          onClick={() => onToggleCompletion(item.id)}
                          onKeyPress={(e) => handleKeyPress(e, () => onToggleCompletion(item.id))}
                          className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                            item.isCompleted
                              ? 'bg-green-500 border-green-400'
                              : 'border-gray-400 hover:border-green-400'
                          }`}
                          aria-label={item.isCompleted ? 'Mark as incomplete' : 'Mark as complete'}
                          tabIndex={0}
                        >
                          {item.isCompleted && <CheckCircle className="h-4 w-4 text-white" />}
                        </button>
                        <div>
                          <p className={`font-semibold ${item.isCompleted ? 'line-through text-green-300' : ''}`}>
                            {item.task}
                          </p>
                          <p className="text-sm text-gray-300">{item.time}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => onStartEditing(item)}
                          onKeyPress={(e) => handleKeyPress(e, () => onStartEditing(item))}
                          className="p-2 text-blue-400 hover:text-blue-300 hover:bg-blue-500/20 rounded-lg transition-colors"
                          aria-label="Edit task"
                          tabIndex={0}
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => onDelete(item.id)}
                          onKeyPress={(e) => handleKeyPress(e, () => onDelete(item.id))}
                          className="p-2 text-red-400 hover:text-red-300 hover:bg-red-500/20 rounded-lg transition-colors"
                          aria-label="Delete task"
                          tabIndex={0}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Add/Edit Form */}
        {showScheduleForm && (
          <Card className="bg-white/10 backdrop-blur-sm border-white/20">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Plus className="h-6 w-6 text-green-400" />
                <span>{editingItem ? 'Edit Task' : 'Add New Task'}</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={onSubmitSchedule} className="space-y-4">
                <div>
                  <label htmlFor="time" className="block text-sm font-medium text-gray-300 mb-2">
                    Time
                  </label>
                  <input
                    type="time"
                    id="time"
                    name="time"
                    defaultValue={editingItem?.time || ''}
                    required
                    className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label htmlFor="task" className="block text-sm font-medium text-gray-300 mb-2">
                    Task Description
                  </label>
                  <input
                    type="text"
                    id="task"
                    name="task"
                    defaultValue={editingItem?.task || ''}
                    required
                    placeholder="Enter task description..."
                    className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label htmlFor="color" className="block text-sm font-medium text-gray-300 mb-2">
                    Priority Color
                  </label>
                  <select
                    id="color"
                    name="color"
                    defaultValue={editingItem?.color || 'blue'}
                    className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="blue">Blue (Normal)</option>
                    <option value="yellow">Yellow (Medium)</option>
                    <option value="red">Red (High)</option>
                    <option value="green">Green (Low)</option>
                  </select>
                </div>
                <div className="flex space-x-3">
                  <Button
                    type="submit"
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    {editingItem ? 'Update Task' : 'Add Task'}
                  </Button>
                  <Button
                    type="button"
                    onClick={onCancelEdit}
                    variant="outline"
                    className="flex-1 bg-gray-600 hover:bg-gray-700 text-white border-gray-500"
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Add Task Button */}
        {!showScheduleForm && (
          <div className="text-center">
            <Button
              onClick={onShowForm}
              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-8 py-3 rounded-lg shadow-lg transform hover:scale-105 transition-all duration-200"
            >
              <Plus className="h-5 w-5 mr-2" />
              Add New Task
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CalendarWidget;
