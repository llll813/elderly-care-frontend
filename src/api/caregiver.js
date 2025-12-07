import request from './request'

export const caregiverAPI = {
    getList(params) {
        return request({
            url: '/caregivers',
            method: 'get',
            params
        })
    },

    getDetail(caregiverId) {
        return request({
            url: `/caregivers/${caregiverId}`,
            method: 'get'
        })
    },

    create(data) {
        return request({
            url: '/caregivers',
            method: 'post',
            data
        })
    },

    update(caregiverId, data) {
        return request({
            url: `/caregivers/${caregiverId}`,
            method: 'put',
            data
        })
    },

    delete(caregiverId) {
        return request({
            url: `/caregivers/${caregiverId}`,
            method: 'delete'
        })
    },

    getPublicList() {
        return request({
            url: '/caregivers/public',
            method: 'get'
        })
    }
}