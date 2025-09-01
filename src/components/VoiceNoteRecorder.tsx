import React, { useState, useEffect, useRef } from 'react';
import { Button } from '../components/ui/button';
import { Mic, Play, Square, Trash2, ArrowLeft } from 'lucide-react';

// Interface for voice notes
interface VoiceNote {
  id: string;
  text: string;
  timestamp: string;
  audio: string; // Base64 encoded audio data
}

interface VoiceNoteRecorderProps {
  onBack?: () => void;
}

const VoiceNoteRecorder: React.FC<VoiceNoteRecorderProps> = ({ onBack }) => {
  const [voiceNotes, setVoiceNotes] = useState<VoiceNote[]>([]);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [recordingTime, setRecordingTime] = useState<number>(0);
  const [recordingPermission, setRecordingPermission] = useState<boolean | null>(null);
  const [recordingError, setRecordingError] = useState<string | null>(null);
  const [currentPlayingNoteId, setCurrentPlayingNoteId] = useState<string | null>(null);
  
  // Refs for recording
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordingTimerRef = useRef<number | null>(null);
  
  // Load saved voice notes from localStorage on component mount
  useEffect(() => {
    const savedNotes = localStorage.getItem('mindspace_voice_notes');
    if (savedNotes) {
      try {
        setVoiceNotes(JSON.parse(savedNotes));
      } catch (e) {
        console.error('Failed to parse saved voice notes:', e);
      }
    }
  }, []);

  // Function to request microphone permission and initialize recording
  const initializeRecording = async () => {
    console.log('VoiceNoteRecorder: initializeRecording called');
    
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      console.error('VoiceNoteRecorder: Browser does not support getUserMedia');
      setRecordingError('Your browser does not support audio recording.');
      return false;
    }
    
    try {
      console.log('VoiceNoteRecorder: Requesting microphone access...');
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      console.log('VoiceNoteRecorder: Microphone access granted');
      
      // Create a MediaRecorder instance
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      console.log('VoiceNoteRecorder: MediaRecorder created successfully');
      
      // Setup data handlers
      audioChunksRef.current = [];
      
      mediaRecorder.ondataavailable = (event) => {
        console.log('VoiceNoteRecorder: Data available, size:', event.data.size);
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };
      
      mediaRecorder.onstop = () => {
        console.log('VoiceNoteRecorder: Recording stopped, chunks:', audioChunksRef.current.length);
        // Create a blob from the audio chunks
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        console.log('VoiceNoteRecorder: Audio blob created, size:', audioBlob.size);
        
        // Convert blob to base64 for storage
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = () => {
          const base64Audio = reader.result as string;
          console.log('VoiceNoteRecorder: Base64 audio created, length:', base64Audio.length);
          
          // Create a new voice note
          const newNote: VoiceNote = {
            id: Date.now().toString(),
            text: `Voice note recorded on ${new Date().toLocaleString()}`,
            timestamp: 'Just now',
            audio: base64Audio
          };
          
          console.log('VoiceNoteRecorder: New note created:', newNote.id);
          
          // Add the new note to the state
          const updatedNotes = [newNote, ...voiceNotes];
          setVoiceNotes(updatedNotes);
          
          // Save to localStorage
          localStorage.setItem('mindspace_voice_notes', JSON.stringify(updatedNotes));
          console.log('VoiceNoteRecorder: Notes saved to localStorage, total:', updatedNotes.length);
          
          // Show success message
          const toast = document.createElement('div');
          toast.className = 'fixed bottom-4 right-4 bg-teal-500 text-white px-4 py-2 rounded-md shadow-lg animate-fade-in z-50';
          toast.textContent = 'Voice note saved successfully!';
          document.body.appendChild(toast);
          setTimeout(() => {
            toast.classList.add('animate-fade-out');
            setTimeout(() => {
              document.body.removeChild(toast);
            }, 500);
          }, 3000);
        };
        
        // Clean up
        audioChunksRef.current = [];
        if (recordingTimerRef.current) {
          clearInterval(recordingTimerRef.current);
          recordingTimerRef.current = null;
        }
        setRecordingTime(0);
      };
      
      setRecordingPermission(true);
      console.log('VoiceNoteRecorder: Recording permission set to true');
      return true;
    } catch (error) {
      console.error('VoiceNoteRecorder: Error accessing microphone:', error);
      setRecordingPermission(false);
      setRecordingError('Could not access microphone. Please check your browser permissions.');
      return false;
    }
  };

  // Function to start recording
  const startRecording = async () => {
    console.log('VoiceNoteRecorder: startRecording called, isRecording:', isRecording);
    
    if (isRecording) {
      console.log('VoiceNoteRecorder: Already recording, stopping...');
      stopRecording();
      return;
    }
    
    // Initialize recording if needed
    if (recordingPermission === null) {
      console.log('VoiceNoteRecorder: Permission is null, initializing...');
      const initialized = await initializeRecording();
      if (!initialized) {
        console.log('VoiceNoteRecorder: Failed to initialize recording');
        return;
      }
    }
    
    if (mediaRecorderRef.current) {
      try {
        console.log('VoiceNoteRecorder: Starting MediaRecorder...');
        // Start recording
        mediaRecorderRef.current.start();
        setIsRecording(true);
        setRecordingError(null);
        console.log('VoiceNoteRecorder: Recording started successfully');
        
        // Start timer
        recordingTimerRef.current = window.setInterval(() => {
          setRecordingTime(prev => prev + 1);
        }, 1000);
        console.log('VoiceNoteRecorder: Timer started');
      } catch (error) {
        console.error('VoiceNoteRecorder: Error starting recording:', error);
        setRecordingError('Failed to start recording. Please try again.');
      }
    } else {
      console.error('VoiceNoteRecorder: MediaRecorder not available');
    }
  };

  // Function to stop recording
  const stopRecording = () => {
    console.log('VoiceNoteRecorder: stopRecording called, isRecording:', isRecording);
    
    if (!isRecording || !mediaRecorderRef.current) {
      console.log('VoiceNoteRecorder: Not recording or no MediaRecorder');
      return;
    }
    
    try {
      console.log('VoiceNoteRecorder: Stopping MediaRecorder...');
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      
      // Stop and clear timer
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
        recordingTimerRef.current = null;
      }
      console.log('VoiceNoteRecorder: Recording stopped successfully');
    } catch (error) {
      console.error('VoiceNoteRecorder: Error stopping recording:', error);
      setRecordingError('Failed to stop recording. Please try again.');
    }
  };

  // Function to play a voice note
  const playVoiceNote = (noteId: string) => {
    // If already playing the same note, stop it
    if (currentPlayingNoteId === noteId) {
      const audioElement = document.getElementById(`audio-${noteId}`) as HTMLAudioElement;
      if (audioElement) {
        audioElement.pause();
        audioElement.currentTime = 0;
      }
      setCurrentPlayingNoteId(null);
      return;
    }
    
    // If playing a different note, stop the current one
    if (currentPlayingNoteId) {
      const currentAudio = document.getElementById(`audio-${currentPlayingNoteId}`) as HTMLAudioElement;
      if (currentAudio) {
        currentAudio.pause();
        currentAudio.currentTime = 0;
      }
    }
    
    // Play the selected note
    const note = voiceNotes.find(n => n.id === noteId);
    if (note?.audio) {
      const audioElement = document.getElementById(`audio-${noteId}`) as HTMLAudioElement;
      if (audioElement) {
        audioElement.play().catch(error => {
          console.error('Error playing audio:', error);
        });
        setCurrentPlayingNoteId(noteId);
        
        // Set event listener for when audio ends
        audioElement.onended = () => {
          setCurrentPlayingNoteId(null);
        };
      }
    }
  };

  // Function to delete a voice note
  const deleteVoiceNote = (id: string) => {
    const updatedNotes = voiceNotes.filter(note => note.id !== id);
    setVoiceNotes(updatedNotes);
    
    // Update localStorage
    localStorage.setItem('mindspace_voice_notes', JSON.stringify(updatedNotes));
  };

  // Cleanup recording resources on component unmount
  useEffect(() => {
    return () => {
      if (mediaRecorderRef.current && isRecording) {
        mediaRecorderRef.current.stop();
      }
      
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
      }
    };
  }, [isRecording]);

  return (
    <div className="voice-note-recorder">
      {onBack && (
        <div className="mb-4">
          <Button
            onClick={onBack}
            className="bg-white/10 hover:bg-white/20 text-white"
            size="sm"
          >
            <ArrowLeft className="mr-2" size={16} />
            Back to Voice Notes
          </Button>
        </div>
      )}
      <div className="mb-6">
        {voiceNotes.length > 0 && voiceNotes[0] && (
          <div className="bg-white/10 p-4 rounded-lg mb-4">
            <div className="flex items-center gap-3 mb-2">
              <button
                onClick={() => voiceNotes[0] && playVoiceNote(voiceNotes[0].id)}
                className="text-teal-400 hover:text-teal-300 transition-colors p-2 bg-white/10 rounded-full"
              >
                {currentPlayingNoteId === voiceNotes[0]?.id ? (
                  <Square size={16} />
                ) : (
                  <Play size={16} />
                )}
              </button>
              <span className="text-white font-medium">Last Note</span>
              <span className="text-teal-200 text-sm ml-auto">{voiceNotes[0]?.timestamp}</span>
            </div>
            <p className="text-teal-100">
              "{voiceNotes[0]?.text}"
            </p>
            {voiceNotes[0]?.audio && (
              <audio
                id={`audio-${voiceNotes[0].id}`}
                src={voiceNotes[0].audio}
                style={{ display: 'none' }}
              />
            )}
          </div>
        )}
      </div>
      
      <div className="text-center">
        {isRecording ? (
          <div className="mb-4">
            <div className="mb-3 flex items-center justify-center gap-2">
              <span className="inline-block w-3 h-3 bg-red-500 rounded-full animate-pulse"></span>
              <span className="text-white">Recording... {recordingTime}s</span>
            </div>
            <Button 
              onClick={stopRecording}
              className="bg-red-500 hover:bg-red-600 text-white"
            >
              <Square className="mr-2" size={16} />
              Stop Recording
            </Button>
          </div>
        ) : (
          <>
            <Button 
              onClick={startRecording}
              className="bg-teal-500 hover:bg-teal-600 text-white mb-4"
              disabled={recordingPermission === false}
            >
              <Mic className="mr-2" size={16} />
              {onBack ? "Record Voice Note" : "Record New Note"}
            </Button>
            <p className="text-sm text-teal-300">
              {recordingPermission === false 
                ? "Microphone access denied. Please check your browser permissions."
                : "Tap to start recording your thoughts"}
            </p>
            {recordingError && (
              <p className="text-sm text-red-400 mt-2">{recordingError}</p>
            )}
          </>
        )}
      </div>
      
      {voiceNotes.length > 1 && (
        <div className="mt-6 space-y-2">
          <div className="text-white text-sm mb-3">Recent Notes:</div>
          {voiceNotes.slice(1, 4).map((note) => (
            <div key={note.id} className="bg-white/5 p-3 rounded text-teal-200 text-sm flex justify-between items-center">
              <div className="flex items-center gap-2 flex-1">
                <button
                  onClick={() => playVoiceNote(note.id)}
                  className="text-teal-400 hover:text-teal-300 transition-colors"
                >
                  {currentPlayingNoteId === note.id ? (
                    <span className="inline-block w-2 h-2 bg-teal-400 rounded-full animate-pulse"></span>
                  ) : (
                    <Play size={14} />
                  )}
                </button>
                <span className="truncate">{note.text}</span>
                {note.audio && (
                  <audio
                    id={`audio-${note.id}`}
                    src={note.audio}
                    style={{ display: 'none' }}
                  />
                )}
              </div>
              <div className="flex items-center gap-2">
                <span className="text-teal-300/60 text-xs">{note.timestamp}</span>
                <button
                  onClick={() => deleteVoiceNote(note.id)}
                  className="text-red-400 hover:text-red-300 transition-colors p-1"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default VoiceNoteRecorder;
