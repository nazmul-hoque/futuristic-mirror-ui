import { io, Socket } from 'socket.io-client';

class SocketService {
  private socket: Socket | null = null;
  private isConnected: boolean = false;
  private isInFallbackMode: boolean = false;
  private listeners: Map<string, Function[]> = new Map();

  connect(url: string = 'http://localhost:3002') {
    if (!this.socket) {
      try {
        this.socket = io(url, {
          reconnectionAttempts: 3,
          timeout: 5000,
          autoConnect: true
        });

        this.socket.on('connect', () => {
          console.log('Socket connected successfully');
          this.isConnected = true;
          this.isInFallbackMode = false;
        });

        this.socket.on('connect_error', (error) => {
          console.warn('Socket connection error:', error.message);
          this.isConnected = false;
          this.enableFallbackMode();
        });

        this.socket.on('disconnect', () => {
          console.log('Socket disconnected');
          this.isConnected = false;
        });
      } catch (error) {
        console.error('Failed to initialize socket:', error);
        this.enableFallbackMode();
      }
    }
    return this.socket;
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
    this.isConnected = false;
  }

  getSocket() {
    return this.socket;
  }

  isSocketConnected() {
    return this.isConnected;
  }

  isFallbackModeEnabled() {
    return this.isInFallbackMode;
  }

  // Enable fallback mode for demo/offline operation
  private enableFallbackMode() {
    console.log('Enabling fallback mode - will use simulated events');
    this.isInFallbackMode = true;
  }

  // For demo purposes, simulate socket events
  simulateEvent(eventName: string, data: any) {
    if (this.socket && this.isConnected) {
      // Emit to self for demo when connected
      setTimeout(() => {
        this.socket?.emit(eventName, data);
      }, 100);
    } else if (this.isInFallbackMode) {
      // Trigger local listeners in fallback mode
      setTimeout(() => {
        this.triggerListeners(eventName, data);
      }, 100);
    }
  }

  // Register event listeners that work in both modes
  on(eventName: string, callback: Function) {
    // Register with socket if connected
    if (this.socket) {
      this.socket.on(eventName, callback as any);
    }
    
    // Also store in local registry for fallback mode
    if (!this.listeners.has(eventName)) {
      this.listeners.set(eventName, []);
    }
    this.listeners.get(eventName)?.push(callback);
  }

  // Remove event listeners
  off(eventName: string, callback?: Function) {
    if (this.socket) {
      if (callback) {
        this.socket.off(eventName, callback as any);
      } else {
        this.socket.off(eventName);
      }
    }
    
    // Also remove from local registry
    if (callback && this.listeners.has(eventName)) {
      const callbacks = this.listeners.get(eventName);
      if (callbacks) {
        const index = callbacks.indexOf(callback);
        if (index !== -1) {
          callbacks.splice(index, 1);
        }
      }
    } else if (!callback) {
      this.listeners.delete(eventName);
    }
  }

  // Trigger local event listeners (for fallback mode)
  private triggerListeners(eventName: string, data: any) {
    if (this.listeners.has(eventName)) {
      this.listeners.get(eventName)?.forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error(`Error in ${eventName} listener:`, error);
        }
      });
    }
  }
}

const socketService = new SocketService();
export default socketService;
