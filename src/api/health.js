import request from './request'

export const healthAPI = {
    addRecord(data) {
        return request({
            url: '/health-records',
            method: 'post',
            data
        })
    },

    getRecords(elderId, params) {
        return request({
            url: `/health-records/elder/${elderId}`,
            method: 'get',
            params
        })
    },

    getAbnormalRecords(elderId, days, threshold) {
        return request({
            url: `/health-records/elder/${elderId}/abnormal`,
            method: 'get',
            params: { days, threshold }
        })
    },

    getStatistics(elderId, days) {
        return request({
            url: `/health-records/elder/${elderId}/statistics`,
            method: 'get',
            params: { days }
        })
    },

    getHealthSummary(elderId) {
        return request({
            url: `/health-records/elder/${elderId}/summary`,
            method: 'get'
        })
    }
}