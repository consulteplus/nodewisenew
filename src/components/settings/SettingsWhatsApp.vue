<script setup>
import { ref, computed } from 'vue'
import { store } from '@/store'
import { Smartphone, QrCode, Bell, CheckCircle2, AlertCircle, RefreshCw, LogOut } from 'lucide-vue-next'

const waData = computed(() => store.settings?.whatsapp || { connected: false, number: null })
const notifications = computed(() => store.settings?.whatsappValues || {})

const isConnecting = ref(false)
const qrCodeUrl = ref('https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=NodeWise-Demo-Auth')

const connect = () => {
    isConnecting.value = true
    // Simulate connection delay
    setTimeout(() => {
        store.connectWhatsApp('+55 11 99999-9999')
        isConnecting.value = false
    }, 2000)
}

const disconnect = () => {
    store.disconnectWhatsApp()
}

const toggleNotification = (key) => {
    store.toggleWhatsAppNotification(key)
}
</script>

<template>
  <div class="space-y-8 animate-fade-in">
    <!-- Connection Status -->
    <div class="glass-panel p-6">
        <div class="flex flex-col md:flex-row gap-8 items-center">
            <!-- QR Code / Status Icon -->
            <div class="w-48 h-48 bg-gray-50 rounded-xl flex items-center justify-center border-2 border-dashed border-gray-200 relative overflow-hidden">
                <div v-if="waData.connected" class="bg-green-50 w-full h-full flex flex-col items-center justify-center text-green-600">
                    <CheckCircle2 class="w-16 h-16 mb-2" />
                    <span class="font-bold text-sm">Conectado</span>
                </div>
                <div v-else-if="isConnecting" class="w-full h-full flex flex-col items-center justify-center text-blue-600 bg-blue-50">
                    <RefreshCw class="w-10 h-10 animate-spin mb-2" />
                    <span class="text-xs font-medium">Sincronizando...</span>
                </div>
                <img v-else :src="qrCodeUrl" class="w-40 h-40 opacity-80 mix-blend-multiply" alt="QR Code" />
            </div>

            <!-- Instructions / Info -->
            <div class="flex-1 space-y-4 text-center md:text-left">
                <div v-if="!waData.connected">
                    <h2 class="text-lg font-bold flex items-center gap-2 justify-center md:justify-start">
                        <QrCode class="w-5 h-5 text-gray-500" />
                        Conectar WhatsApp
                    </h2>
                    <p class="text-sm text-gray-500 mt-2 max-w-md">
                        Abra o WhatsApp no seu celular, vá em <strong>Aparelhos Conectados > Conectar um aparelho</strong> e aponte a câmera para o QR Code ao lado.
                    </p>
                    <button 
                        @click="connect"
                        class="mt-4 px-6 py-2 bg-green-600 text-white text-sm font-bold rounded-lg hover:bg-green-700 transition-colors shadow-sm active:scale-95"
                    >
                        Simular Leitura do QR Code
                    </button>
                    <p class="text-[10px] text-gray-400 mt-2">
                        * Ambiente de demonstração. O QR Code é ilustrativo.
                    </p>
                </div>

                <div v-else>
                    <h2 class="text-lg font-bold text-green-700 flex items-center gap-2 justify-center md:justify-start">
                        <Smartphone class="w-5 h-5" />
                        WhatsApp Conectado
                    </h2>
                    <p class="text-sm text-gray-600 mt-1">
                        Dispositivo ativo: <strong>{{ waData.number }}</strong>
                    </p>
                    <p class="text-xs text-gray-400 mt-4">
                        O sistema enviará notificações automáticas para este número conforme suas preferências abaixo.
                    </p>
                    <button 
                        @click="disconnect"
                        class="mt-4 px-4 py-2 border border-red-200 text-red-600 text-xs font-bold rounded-lg hover:bg-red-50 transition-colors flex items-center gap-2 mx-auto md:mx-0"
                    >
                        <LogOut class="w-3 h-3" /> Desconectar
                    </button>
                </div>
            </div>
        </div>
    </div>

    <!-- Notification Preferences -->
    <div class="glass-panel" :class="{ 'opacity-50 pointer-events-none grayscale': !waData.connected }">
        <div class="px-6 py-4 border-b border-gray-50 flex justify-between items-center">
            <h3 class="font-bold text-sm flex items-center gap-2">
                <Bell class="w-4 h-4 text-gray-500" />
                Preferências de Notificação
            </h3>
        </div>
        
        <div class="divide-y divide-gray-50">
            <div v-for="(value, key) in notifications" :key="key" class="p-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                <div>
                    <div class="text-sm font-medium text-gray-900">{{ value.label }}</div>
                    <div class="text-xs text-gray-500">{{ value.description }}</div>
                </div>
                <button 
                    @click="toggleNotification(key)"
                    class="w-10 h-5 rounded-full transition-colors relative"
                    :class="value.enabled ? 'bg-green-500' : 'bg-gray-200'"
                >
                    <div 
                        class="w-3 h-3 bg-white rounded-full absolute top-1 transition-transform shadow-sm"
                        :class="value.enabled ? 'left-6' : 'left-1'"
                    ></div>
                </button>
            </div>
        </div>
    </div>
  </div>
</template>

<style scoped>
.animate-fade-in {
  animation: fadeIn 0.4s ease-out forwards;
}
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
