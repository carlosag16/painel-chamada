import { io, Socket } from 'socket.io-client'

class SocketService {
  private socket: Socket | null = null
  private connectionStatus: 'connecting' | 'connected' | 'disconnected' = 'disconnected'
  private statusCallbacks: ((status: string) => void)[] = []
  
  connect(): Socket {
    if (!this.socket) {
      this.connectionStatus = 'connecting'
      this.notifyStatusChange()
      
      this.socket = io(process.env.NODE_ENV === 'production' 
        ? 'https://your-production-url.com' 
        : 'http://localhost:3000'
      )
      
      this.socket.on('connect', () => {
        console.log('✅ Socket.IO conectado!', this.socket?.id)
        this.connectionStatus = 'connected'
        this.notifyStatusChange()
      })
      
      this.socket.on('disconnect', () => {
        console.log('❌ Socket.IO desconectado')
        this.connectionStatus = 'disconnected'
        this.notifyStatusChange()
      })
      
      this.socket.on('connect_error', (error) => {
        console.error('🚫 Erro de conexão Socket.IO:', error)
        this.connectionStatus = 'disconnected'
        this.notifyStatusChange()
      })
    }
    return this.socket
  }
  
  private notifyStatusChange() {
    this.statusCallbacks.forEach(callback => callback(this.connectionStatus))
  }
  
  onStatusChange(callback: (status: string) => void) {
    this.statusCallbacks.push(callback)
    callback(this.connectionStatus) // Chamar imediatamente com status atual
  }
  
  getStatus() {
    return this.connectionStatus
  }
  
  disconnect() {
    if (this.socket) {
      this.socket.disconnect()
      this.socket = null
    }
  }
  
  getSocket(): Socket | null {
    return this.socket
  }
  
  emit(event: string, data: any) {
    if (this.socket) {
      this.socket.emit(event, data)
    }
  }
  
  on(event: string, callback: (data: any) => void) {
    if (this.socket) {
      this.socket.on(event, callback)
    }
  }
  
  off(event: string, callback?: (data: any) => void) {
    if (this.socket) {
      this.socket.off(event, callback)
    }
  }
}

export const socketService = new SocketService()
export default socketService