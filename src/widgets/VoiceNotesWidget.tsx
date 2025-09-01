import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Mic } from 'lucide-react';
import VoiceNoteRecorder from '../components/VoiceNoteRecorder';

const VoiceNotesWidget: React.FC = () => {
  return (
    <Card className="bg-gradient-to-br from-teal-900/20 to-green-900/20 border-teal-500/30 backdrop-blur-md animate-slide-up">
      <CardHeader>
        <CardTitle className="text-3xl font-bold text-white flex items-center gap-3">
          <Mic className="text-teal-400" size={36} />
          Voice Notes
        </CardTitle>
      </CardHeader>
      <CardContent>
        <VoiceNoteRecorder />
      </CardContent>
    </Card>
  );
};

export default React.memo(VoiceNotesWidget);
