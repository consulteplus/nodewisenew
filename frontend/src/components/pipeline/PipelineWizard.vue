<script setup>
import { computed } from 'vue'
import { store } from '@/store'
import ProgressBar from '@/components/ProgressBar.vue'
import OnboardingStep from './OnboardingStep.vue'
import ConnectionStep from './ConnectionStep.vue'
import WebsiteConnectionStep from './WebsiteConnectionStep.vue'
import CompetitorStep from './CompetitorStep.vue'
import ValidationStep from './ValidationStep.vue'
import SegmentationStep from './SegmentationStep.vue'
import StrategyStep from './StrategyStep.vue'
import CadenceStep from './CadenceStep.vue'
import ContentCalendarStep from './ContentCalendarStep.vue'

const stepLabels = [
  'Onboarding',
  'LinkedIn',
  'Website',
  'Concorrentes',
  'Validação',
  'Segmentação',
  'Estratégia',
  'Cadência',
  'Conteúdo'
]

const currentStepComponent = computed(() => {
  switch (store.pipeline.currentStep) {
    case 1: return OnboardingStep
    case 2: return ConnectionStep
    case 3: return WebsiteConnectionStep
    case 4: return CompetitorStep
    case 5: return ValidationStep
    case 6: return SegmentationStep
    case 7: return StrategyStep
    case 8: return CadenceStep
    case 9: return ContentCalendarStep
    default: return OnboardingStep
  }
})
</script>

<template>
  <div class="max-w-6xl mx-auto py-8 px-4">
    <!-- Progress Bar -->
    <div class="mb-8">
      <div class="flex justify-between text-xs font-medium text-gray-500 mb-4 uppercase tracking-wider">
        <span>Configuração do Agente IA</span>
        <span>Passo {{ store.pipeline.currentStep }} de 9</span>
      </div>
      <ProgressBar 
        :current-step="store.pipeline.currentStep" 
        :total-steps="9"
        :steps="stepLabels"
      />
    </div>

    <!-- Step Content -->
    <div class="bg-white border boundary-gray-100 rounded-xl shadow-sm p-8 min-h-[500px] flex flex-col relative overflow-hidden">
      <Transition name="slide-fade" mode="out-in">
        <component :is="currentStepComponent" :formData="store.pipeline.formData" />
      </Transition>
    </div>
  </div>
</template>

<style scoped>
.slide-fade-enter-active,
.slide-fade-leave-active {
  transition: all 0.3s ease-out;
}

.slide-fade-enter-from {
  opacity: 0;
  transform: translateX(20px);
}

.slide-fade-leave-to {
  opacity: 0;
  transform: translateX(-20px);
}
</style>
