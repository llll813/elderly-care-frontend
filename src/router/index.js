import { createRouter, createWebHistory } from 'vue-router'
import Layout from '@/views/Layout.vue'

const routes = [
    {
        path: '/login',
        name: 'Login',
        component: () => import('@/views/Login.vue')
    },
    {
        path: '/',
        component: Layout,
        redirect: '/dashboard',
        children: [
            {
                path: 'dashboard',
                name: 'Dashboard',
                component: () => import('@/views/Dashboard.vue'),
                meta: { title: '首页概览' }
            },
            {
                path: 'elders',
                name: 'ElderList',
                component: () => import('@/views/elder/ElderList.vue'),
                meta: { title: '老人档案' }
            },
            {
                path: 'elders/:id',
                name: 'ElderDetail',
                component: () => import('@/views/elder/ElderDetail.vue'),
                meta: { title: '老人详情' }
            },
            {
                path: 'caregivers',
                name: 'CaregiverList',
                component: () => import('@/views/caregiver/CaregiverList.vue'),
                meta: { title: '护工管理' }
            },
            {
                path: 'appointments',
                name: 'AppointmentList',
                component: () => import('@/views/appointment/AppointmentList.vue'),
                meta: { title: '服务预约' }
            },
            {
                path: 'health',
                name: 'HealthMonitor',
                component: () => import('@/views/health/HealthMonitor.vue'),
                meta: { title: '健康监测' }
            },
            {
                path: 'services',
                name: 'ServiceList',
                component: () => import('@/views/service/ServiceList.vue'),
                meta: { title: '服务项目' }
            }
        ]
    }
]

const router = createRouter({
    history: createWebHistory(),
    routes
})

router.beforeEach((to, from, next) => {
    const token = localStorage.getItem('token')

    if (to.path !== '/login' && !token) {
        next('/login')
    } else {
        next()
    }
})

export default router