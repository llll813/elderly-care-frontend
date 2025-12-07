import request from './request'

export const elderAPI = {
    createProfile(data) {
        return request({
            url: '/elders',
            method: 'post',
            data
        })
    },

    getList(params) {
        return request({
            url: '/elders',
            method: 'get',
            params
        })
    },

    getDetail(elderId) {
        return request({
            url: `/elders/${elderId}`,
            method: 'get'
        })
    },

    update(elderId, data) {
        return request({
            url: `/elders/${elderId}`,
            method: 'put',
            data
        })
    },

    delete(elderId) {
        return request({
            url: `/elders/${elderId}`,
            method: 'delete'
        })
    }
}