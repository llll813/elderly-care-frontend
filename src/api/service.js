import request from './request'

export const serviceAPI = {
    getList(params) {
        return request({
            url: '/services',
            method: 'get',
            params
        })
    },

    getDetail(serviceId) {
        return request({
            url: `/services/${serviceId}`,
            method: 'get'
        })
    },

    create(data) {
        return request({
            url: '/services',
            method: 'post',
            data
        })
    },

    update(serviceId, data) {
        return request({
            url: `/services/${serviceId}`,
            method: 'put',
            data
        })
    },

    delete(serviceId) {
        return request({
            url: `/services/${serviceId}`,
            method: 'delete'
        })
    }
}