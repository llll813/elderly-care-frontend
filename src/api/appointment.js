import request from './request'

export const appointmentAPI = {
    create(data) {
        return request({
            url: '/appointments',
            method: 'post',
            data
        })
    },

    getList(params) {
        return request({
            url: '/appointments',
            method: 'get',
            params
        })
    },

    getElderAppointments(elderId, days = 30) {
        return request({
            url: `/appointments/elder/${elderId}`,
            method: 'get',
            params: { days }
        })
    },

    updateStatus(appointmentId, status) {
        return request({
            url: `/appointments/${appointmentId}/status`,
            method: 'put',
            data: { status }
        })
    },

    cancel(appointmentId) {
        return request({
            url: `/appointments/${appointmentId}/cancel`,
            method: 'put'
        })
    }
}