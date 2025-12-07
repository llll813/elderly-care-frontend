<template>
  <div class="elder-detail">
    <el-button @click="goBack" :icon="ArrowLeft" style="margin-bottom: 20px;">
      返回
    </el-button>

    <!-- 基本信息 -->
    <el-card class="info-card">
      <template #header>
        <div class="card-header">
          <span>基本信息</span>
          <el-button type="primary" size="small" @click="handleEdit">
            编辑
          </el-button>
        </div>
      </template>
      <el-descriptions :column="2" border>
        <el-descriptions-item label="姓名">{{ elderInfo.name }}</el-descriptions-item>
        <el-descriptions-item label="性别">{{ elderInfo.gender }}</el-descriptions-item>
        <el-descriptions-item label="年龄">{{ elderInfo.age }}岁</el-descriptions-item>
        <el-descriptions-item label="出生日期">{{ elderInfo.birth_date }}</el-descriptions-item>
        <el-descriptions-item label="联系电话">{{ elderInfo.phone }}</el-descriptions-item>
        <el-descriptions-item label="紧急联系人">{{ elderInfo.emergency_contact }}</el-descriptions-item>
        <el-descriptions-item label="紧急联系电话">{{ elderInfo.emergency_phone }}</el-descriptions-item>
        <el-descriptions-item label="居住地址" :span="2">{{ elderInfo.address }}</el-descriptions-item>
        <el-descriptions-item label="过敏史" :span="2">
          <el-tag v-if="elderInfo.allergy_history" type="danger">{{ elderInfo.allergy_history }}</el-tag>
          <span v-else>无</span>
        </el-descriptions-item>
        <el-descriptions-item label="慢性病" :span="2">
          <el-tag
              v-for="disease in parseChronicDisease(elderInfo.chronic_disease)"
              :key="disease"
              type="warning"
              style="margin-right: 8px;"
          >
            {{ disease }}
          </el-tag>
        </el-descriptions-item>
      </el-descriptions>
    </el-card>

    <!-- 健康概览 -->
    <el-card class="health-card">
      <template #header>
        <span>健康概览</span>
      </template>
      <el-row :gutter="20">
        <el-col :span="6">
          <div class="health-stat">
            <div class="stat-label">监测记录</div>
            <div class="stat-value">{{ healthSummary.total_records || 0 }}</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="health-stat">
            <div class="stat-label">平均收缩压</div>
            <div class="stat-value">{{ healthSummary.avg_systolic || '-' }}</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="health-stat">
            <div class="stat-label">平均心率</div>
            <div class="stat-value">{{ healthSummary.avg_heart_rate || '-' }}</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="health-stat">
            <div class="stat-label">最后监测</div>
            <div class="stat-value small">{{ formatDate(healthSummary.last_measure_time) }}</div>
          </div>
        </el-col>
      </el-row>
      <el-button
          type="primary"
          style="margin-top: 20px;"
          @click="viewHealthRecords"
      >
        查看健康记录
      </el-button>
    </el-card>

    <!-- 预约记录 -->
    <el-card>
      <template #header>
        <div class="card-header">
          <span>最近预约记录</span>
          <el-button type="success" size="small" @click="createAppointment">
            新建预约
          </el-button>
        </div>
      </template>
      <el-table :data="appointments" stripe v-loading="appointmentLoading">
        <el-table-column prop="appointment_time" label="预约时间" width="180">
          <template #default="{ row }">
            {{ formatDateTime(row.appointment_time) }}
          </template>
        </el-table-column>
        <el-table-column prop="service_name" label="服务项目" />
        <el-table-column prop="caregiver_name" label="护工" width="100" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">{{ row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="actual_fee" label="费用" width="100">
          <template #default="{ row }">
            ¥{{ row.actual_fee }}
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { ArrowLeft } from '@element-plus/icons-vue'
import { elderAPI } from '@/api/elder'
import { appointmentAPI } from '@/api/appointment'
import { healthAPI } from '@/api/health'
import dayjs from 'dayjs'

const route = useRoute()
const router = useRouter()

const elderId = route.params.id
const elderInfo = ref({})
const healthSummary = ref({})
const appointments = ref([])
const appointmentLoading = ref(false)

const goBack = () => {
  router.back()
}

const parseChronicDisease = (diseases) => {
  if (!diseases) return []
  return diseases.split(',').filter(d => d.trim())
}

const formatDate = (date) => {
  return date ? dayjs(date).format('YYYY-MM-DD') : '-'
}

const formatDateTime = (datetime) => {
  return datetime ? dayjs(datetime).format('YYYY-MM-DD HH:mm') : '-'
}

const getStatusType = (status) => {
  const typeMap = {
    '待服务': 'warning',
    '服务中': 'primary',
    '已完成': 'success',
    '已取消': 'info'
  }
  return typeMap[status] || 'info'
}

const loadElderInfo = async () => {
  try {
    const res = await elderAPI.getDetail(elderId)
    elderInfo.value = res.data
  } catch (error) {
    ElMessage.error('加载老人信息失败')
  }
}

const loadHealthSummary = async () => {
  try {
    const res = await healthAPI.getHealthSummary(elderId)
    healthSummary.value = res.data
  } catch (error) {
    console.error('加载健康概览失败', error)
  }
}

const loadAppointments = async () => {
  appointmentLoading.value = true
  try {
    const res = await appointmentAPI.getElderAppointments(elderId, 30)
    appointments.value = res.data.slice(0, 5) // 只显示最近5条
  } catch (error) {
    ElMessage.error('加载预约记录失败')
  } finally {
    appointmentLoading.value = false
  }
}

const handleEdit = () => {
  // 跳转到编辑页面或打开编辑对话框
  router.push(`/elders/${elderId}/edit`)
}

const viewHealthRecords = () => {
  router.push({
    path: '/health',
    query: { elderId }
  })
}

const createAppointment = () => {
  router.push({
    path: '/appointments',
    query: { elderId }
  })
}

onMounted(() => {
  loadElderInfo()
  loadHealthSummary()
  loadAppointments()
})
</script>

<style scoped>
.elder-detail {
  padding: 0;
}

.info-card,
.health-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.health-stat {
  text-align: center;
  padding: 20px;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.stat-label {
  color: #909399;
  font-size: 14px;
  margin-bottom: 10px;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
}

.stat-value.small {
  font-size: 14px;
}
</style>