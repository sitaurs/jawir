// MQTT Service for IoT Communication
// Connects to MQTT broker for fire detection and fan dimmer control

import mqtt, { MqttClient, IClientOptions } from 'mqtt'
import { useIotStore } from '@stores/iotStore'

// MQTT Topics
export const MQTT_TOPICS = {
  // Fire Detection
  FIRE_TEMP: 'zaks/enggangodinginmcu/fire/temperature',
  FIRE_HUMIDITY: 'zaks/enggangodinginmcu/fire/humidity',
  FIRE_GAS: 'zaks/enggangodinginmcu/fire/gas',
  FIRE_ALARM: 'zaks/enggangodinginmcu/fire/alarm',
  FIRE_BUZZER_CMD: 'zaks/enggangodinginmcu/fire/buzzer/cmd',
  
  // Fan Dimmer
  FAN_SPEED: 'zaks/enggangodinginmcu/fan/speed',
  FAN_STATUS: 'zaks/enggangodinginmcu/fan/status',
  FAN_CMD: 'zaks/enggangodinginmcu/fan/cmd',
}

// Broker settings
const DEFAULT_BROKER = 'wss://broker.hivemq.com:8884/mqtt'
const CLIENT_ID = `jawir-os-${Math.random().toString(16).slice(2, 10)}`

let client: MqttClient | null = null
let reconnectAttempts = 0
const MAX_RECONNECT_ATTEMPTS = 10

/**
 * Connect to MQTT broker
 */
export function connectMqtt(brokerUrl?: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const url = brokerUrl || DEFAULT_BROKER
    
    const options: IClientOptions = {
      clientId: CLIENT_ID,
      clean: true,
      connectTimeout: 10000,
      reconnectPeriod: 5000,
    }
    
    const { addMqttLog } = useIotStore.getState()
    addMqttLog(`Connecting to ${url}...`)
    
    try {
      client = mqtt.connect(url, options)
      
      client.on('connect', () => {
        addMqttLog('✅ Connected to MQTT broker')
        reconnectAttempts = 0
        subscribeToTopics()
        resolve()
      })
      
      client.on('error', (error) => {
        addMqttLog(`❌ MQTT Error: ${error.message}`)
        reject(error)
      })
      
      client.on('reconnect', () => {
        reconnectAttempts++
        addMqttLog(`🔄 Reconnecting... (attempt ${reconnectAttempts})`)
        
        if (reconnectAttempts >= MAX_RECONNECT_ATTEMPTS) {
          addMqttLog('❌ Max reconnect attempts reached')
          client?.end()
        }
      })
      
      client.on('offline', () => {
        addMqttLog('📴 MQTT offline')
        useIotStore.getState().setFireDetection({ online: false })
        useIotStore.getState().setFanDimmer({ online: false })
      })
      
      client.on('message', handleMessage)
      
    } catch (error) {
      addMqttLog(`❌ Connection failed: ${error}`)
      reject(error)
    }
  })
}

/**
 * Subscribe to all IoT topics
 */
function subscribeToTopics() {
  if (!client) return
  
  const topics = [
    MQTT_TOPICS.FIRE_TEMP,
    MQTT_TOPICS.FIRE_HUMIDITY,
    MQTT_TOPICS.FIRE_GAS,
    MQTT_TOPICS.FIRE_ALARM,
    MQTT_TOPICS.FAN_SPEED,
    MQTT_TOPICS.FAN_STATUS,
  ]
  
  client.subscribe(topics, (error) => {
    if (error) {
      useIotStore.getState().addMqttLog(`❌ Subscribe error: ${error.message}`)
    } else {
      useIotStore.getState().addMqttLog('📡 Subscribed to IoT topics')
      useIotStore.getState().setFireDetection({ online: true })
      useIotStore.getState().setFanDimmer({ online: true })
    }
  })
}

/**
 * Handle incoming MQTT messages
 */
function handleMessage(topic: string, message: Buffer) {
  const payload = message.toString()
  const { setFireDetection, setFanDimmer, addMqttLog } = useIotStore.getState()
  
  // Log the message (truncate long messages)
  const logPayload = payload.length > 50 ? payload.slice(0, 50) + '...' : payload
  addMqttLog(`📥 ${topic.split('/').pop()}: ${logPayload}`)
  
  switch (topic) {
    case MQTT_TOPICS.FIRE_TEMP:
      setFireDetection({ temperature: parseFloat(payload) || 0 })
      break
      
    case MQTT_TOPICS.FIRE_HUMIDITY:
      setFireDetection({ humidity: parseFloat(payload) || 0 })
      break
      
    case MQTT_TOPICS.FIRE_GAS:
      setFireDetection({ gasLevel: parseFloat(payload) || 0 })
      break
      
    case MQTT_TOPICS.FIRE_ALARM:
      setFireDetection({ alarmActive: payload === 'ON' || payload === '1' })
      break
      
    case MQTT_TOPICS.FAN_SPEED:
      setFanDimmer({ speed: parseInt(payload) || 0 })
      break
      
    case MQTT_TOPICS.FAN_STATUS:
      setFanDimmer({ isOn: payload === 'ON' || payload === '1' })
      break
  }
}

/**
 * Publish message to MQTT topic
 */
export function publishMqtt(topic: string, message: string): boolean {
  if (!client || !client.connected) {
    useIotStore.getState().addMqttLog('❌ Cannot publish: Not connected')
    return false
  }
  
  client.publish(topic, message, { qos: 1 }, (error) => {
    if (error) {
      useIotStore.getState().addMqttLog(`❌ Publish error: ${error.message}`)
    } else {
      useIotStore.getState().addMqttLog(`📤 ${topic.split('/').pop()}: ${message}`)
    }
  })
  
  return true
}

/**
 * Send command to IoT device
 */
export function sendIotCommand(device: 'buzzer' | 'fan', command: string): boolean {
  const topic = device === 'buzzer' 
    ? MQTT_TOPICS.FIRE_BUZZER_CMD 
    : MQTT_TOPICS.FAN_CMD
  
  return publishMqtt(topic, command)
}

/**
 * Disconnect from MQTT broker
 */
export function disconnectMqtt(): void {
  if (client) {
    client.end()
    client = null
    useIotStore.getState().addMqttLog('🔌 Disconnected from MQTT')
    useIotStore.getState().setFireDetection({ online: false })
    useIotStore.getState().setFanDimmer({ online: false })
  }
}

/**
 * Check if MQTT is connected
 */
export function isMqttConnected(): boolean {
  return client?.connected || false
}

/**
 * Get MQTT client instance (for advanced usage)
 */
export function getMqttClient(): MqttClient | null {
  return client
}
