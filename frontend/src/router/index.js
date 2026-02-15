import { createRouter, createWebHistory } from 'vue-router'
import DashboardView from '../views/DashboardView.vue'
import StrategyView from '../components/StrategyView.vue'
import InboundView from '../components/InboundView.vue'
import OutboundView from '../components/OutboundView.vue'
import SettingsView from '../components/SettingsView.vue'
import LoginView from '../views/LoginView.vue'
import SignupView from '../views/SignupView.vue'
import { supabase } from '../services/supabase'

// Fallback for missing views - creating placeholders if needed or pointing to StrategyView
const CRMView = StrategyView
const IntegrationsView = SettingsView

const router = createRouter({
    history: createWebHistory(),
    routes: [
        {
            path: '/login',
            name: 'login',
            component: LoginView,
            meta: { public: true }
        },
        {
            path: '/signup',
            name: 'signup',
            component: SignupView,
            meta: { public: true }
        },
        {
            path: '/',
            name: 'dashboard',
            component: DashboardView
        },
        {
            path: '/strategy',
            name: 'strategy',
            component: StrategyView
        },
        {
            path: '/crm',
            name: 'crm',
            component: CRMView
        },
        {
            path: '/inbound',
            name: 'inbound',
            component: InboundView
        },
        {
            path: '/outbound',
            name: 'outbound',
            component: OutboundView
        },
        {
            path: '/integrations',
            name: 'integrations',
            component: IntegrationsView
        }
    ]
})

router.beforeEach(async (to, from, next) => {
    const { data: { session } } = await supabase.auth.getSession()

    if (!session && !to.meta.public) {
        next('/login')
    } else if (session && to.meta.public) {
        next('/')
    } else {
        next()
    }
})

export default router
