import dayjs from 'dayjs'

/**
 * 格式化日期时间
 */
export const formatDateTime = (date, format = 'YYYY-MM-DD HH:mm:ss') => {
    return date ? dayjs(date).format(format) : '-'
}

/**
 * 格式化日期
 */
export const formatDate = (date) => {
    return formatDateTime(date, 'YYYY-MM-DD')
}

/**
 * 计算年龄
 */
export const calculateAge = (birthDate) => {
    return dayjs().diff(dayjs(birthDate), 'year')
}

/**
 * 获取状态类型
 */
export const getStatusType = (status) => {
    const typeMap = {
        '待服务': 'warning',
        '服务中': 'primary',
        '已完成': 'success',
        '已取消': 'info',
        '在职': 'success',
        '休假': 'warning',
        '离职': 'info'
    }
    return typeMap[status] || 'info'
}

/**
 * 数字格式化
 */
export const formatNumber = (num, decimals = 2) => {
    return Number(num).toFixed(decimals)
}