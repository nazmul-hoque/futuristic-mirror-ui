import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Calendar } from 'lucide-react';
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
  onCancelEdit
}) => {
  return (
    <Card className="bg-gradient-to-br from-green-900/20 to-blue-900/20 border-green-500/30 backdrop-blur-md animate-slide-up">
      <CardHeader>
        <CardTitle className="text-3xl font-bold text-white flex items-center gap-3">
          <Calendar className="text-green-400" size={36} />
          Today's Schedule
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {schedule.length > 0 ? (
            schedule.map((item) => (
              <div 
                key={item.id} 
                className={`flex items-center gap-4 p-3 bg-white/10 rounded-lg backdrop-blur-sm ${item.isCompleted ? 'opacity-60' : ''}`}
              >
                <div 
                  className={`w-3 h-3 rounded-full ${item.color} cursor-pointer`}
                  onClick={() => onToggleCompletion(item.id)}
                  title={item.isCompleted ? "Mark as incomplete" : "Mark as complete"}
                />
                <span className="text-white font-medium w-20">{item.time}</span>
                <span className={`text-blue-200 flex-1 ${item.isCompleted ? 'line-through' : ''}`}>{item.task}</span>
                <div className="flex gap-2">
                  <button 
                    className="text-xs bg-blue-500/30 hover:bg-blue-500/50 text-white p-1 rounded"
                    onClick={() => onStartEditing(item)}
                  >
                    Edit
                  </button>
                  <button 
                    className="text-xs bg-red-500/30 hover:bg-red-500/50 text-white p-1 rounded"
                    onClick={() => onDelete(item.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center text-white/60 py-4">No scheduled tasks for today</div>
          )}
        </div>
        
        {showScheduleForm ? (
          <div className="mt-6 bg-white/10 p-4 rounded-lg">
            <h3 className="text-white font-medium mb-3">
              {editingItem ? 'Edit Task' : 'Add New Task'}
            </h3>
            <form onSubmit={onSubmitSchedule} className="space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-sm text-gray-300 mb-1">Time</label>
                  <input 
                    type="text" 
                    name="time" 
                    className="w-full bg-white/20 text-white border-0 rounded p-2"
                    placeholder="e.g. 10:00 AM"
                    defaultValue={editingItem?.time || ''}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-300 mb-1">Task</label>
                  <input 
                    type="text" 
                    name="task" 
                    className="w-full bg-white/20 text-white border-0 rounded p-2"
                    placeholder="Task description"
                    defaultValue={editingItem?.task || ''}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-300 mb-1">Color</label>
                  <select 
                    name="color" 
                    className="w-full bg-white/20 text-white border-0 rounded p-2"
                    defaultValue={editingItem?.color || 'bg-blue-500'}
                  >
                    <option value="bg-purple-500">Purple</option>
                    <option value="bg-blue-500">Blue</option>
                    <option value="bg-green-500">Green</option>
                    <option value="bg-yellow-500">Yellow</option>
                    <option value="bg-red-500">Red</option>
                    <option value="bg-pink-500">Pink</option>
                    <option value="bg-indigo-500">Indigo</option>
                  </select>
                </div>
                <div className="flex justify-end gap-2 mt-2">
                  <Button 
                    type="button"
                    variant="outline"
                    className="bg-white/10 text-white hover:bg-white/20 border-0"
                    onClick={onCancelEdit}
                  >
                    Cancel
                  </Button>
                  <Button 
                    type="submit"
                    className="bg-green-500 hover:bg-green-600 text-white"
                  >
                    {editingItem ? 'Save Changes' : 'Add Task'}
                  </Button>
                </div>
              </div>
            </form>
          </div>
        ) : (
          <div className="mt-4 text-center">
            <Button 
              onClick={onShowForm}
              className="bg-green-500 hover:bg-green-600 text-white"
            >
              Add New Task
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default CalendarWidget;
