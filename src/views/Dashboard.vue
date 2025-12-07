<template>
  <div class="dashboard">
    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stats-row">
      <el-col :span="6">
        <el-card class="stat-card elder-card">
          <div class="stat-content">
            <el-icon class="stat-icon"><User /></el-icon>
            <div>
              <div class="stat-value">{{ stats.elderCount }}</div>
              <div class="stat-label">老人总数</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card caregiver-card">
          <div class="stat-content">
            <el-icon class="stat-icon"><UserFilled /></el-icon>
            <div>
              <div class="stat-value">{{ stats.caregiverCount }}</div>
              <div class="stat-label">在职护工</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card appointment-card">
          <div class="stat-content">
            <el-icon class="stat-icon"><Calendar /></el-icon>
            <div>
              <div class="stat-value">{{ stats.todayAppointments }}</div>
              <div class="stat-label">今日预约</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card alert-card">
          <div class="stat-content">
            <el-icon class="stat-icon"><Warning /></el-icon>
            <div>
              <div class="stat-value">{{ stats.healthAlerts }}</div>
              <div class="stat-label">健康警报</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 图表区域 -->
    <el-row :gutter="20" class="chart-row">
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>本月服务趋势</span>
          </template>
          <div ref="serviceChartRef" style="height: 300px;"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>服务类型分布</span>
          </template>
          <div ref="categoryChartRef" style="height: 300px;"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 待办事项 -->
    <el-row :gutter="20" class="table-row">
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>今日待服务预约</span>
          </template>
          <el-table :data="todayAppointments" stripe>
            <el-table-column prop="elder_name" label="老人姓名" width="100" />
            <el-table-column prop="service_name" label="服务项目" />
            <el-table-column prop="appointment_time" label="预约时间" width="180">
              <template #default="{ row }">
                {{ formatDateTime(row.appointment_time) }}
              </template>
            </el-table-column>
            <el-table-column prop="caregiver_name" label="护工" width="100" />
          </el-table>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>健康异常提醒</span>
          </template>
          <el-table :data="healthAlertList" stripe>
            <el-table-column prop="elder_name" label="老人姓名" width="100" />
            <el-table-column prop="alert_type" label="异常类型" width="120" />
            <el-table-column prop="alert_message" label="详情" />
            <el-table-column prop="created_at" label="时间" width="180">
              <template #default="{ row }">
                {{ formatDateTime(row.created_at) }}
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import * as echarts from 'echarts'
import dayjs from 'dayjs'
import { User, UserFilled, Calendar, Warning } from '@element-plus/icons-vue'

const stats = ref({
  elderCount: 0,
  caregiverCount: 0,
  todayAppointments: 0,
  healthAlerts: 0
})

const todayAppointments = ref([])
const healthAlertList = ref([])

const serviceChartRef = ref(null)
const categoryChartRef = ref(null)

const formatDateTime = (dateTime) => {
  return dayjs(dateTime).format('YYYY-MM-DD HH:mm')
}

// 初始化服务趋势图表
const initServiceChart = () => {
  const chart = echarts.init(serviceChartRef.value)

  const option = {
    tooltip: {
      trigger: 'axis'
    },
    xAxis: {
      type: 'category',
      data: ['1日', '5日', '10日', '15日', '20日', '25日', '30日']
    },
    yAxis: {
      type: 'value'
    },
    series: [
      {
        name: '服务次数',
        type: 'line',
        data: [12, 18, 25, 20, 28, 32, 38],
        smooth: true,
        itemStyle: {
          color: '#409EFF'
        }
      }
    ]
  }

  chart.setOption(option)
}

// 初始化服务类型分布图表
const initCategoryChart = () => {
  const chart = echarts.init(categoryChartRef.value)

  const option = {
    tooltip: {
      trigger: 'item'
    },
    series: [
      {
        name: '服务类型',
        type: 'pie',
        radius: '60%',
        data: [
          { value: 35, name: '个人护理' },
          { value: 28, name: '家政服务' },
          { value: 22, name: '医疗陪护' },
          { value: 15, name: '医疗护理' }
        ],
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowOffsetX: 0,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        }
      }
    ]
  }

  chart.setOption(option)
}

// 加载统计数据
const loadStats = async () => {
  // 模拟数据
  stats.value = {
    elderCount: 156,
    caregiverCount: 48,
    todayAppointments: 12,
    healthAlerts: 5
  }
}

// 加载今日预约
const loadTodayAppointments = async () => {
  todayAppointments.value = [
    {
      elder_name: '王大爷',
      service_name: '居家助浴服务',
      appointment_time: '2024-12-05 09:00:00',
      caregiver_name: '陈护工'
    },
    {
      elder_name: '李奶奶',
      service_name: '家庭保洁服务',
      appointment_time: '2024-12-05 10:00:00',
      caregiver_name: '刘护工'
    }
  ]
}

// 加载健康警报
const loadHealthAlerts = async () => {
  healthAlertList.value = [
    {
      elder_name: '王大爷',
      alert_type: '血压异常',
      alert_message: '收缩压152mmHg',
      created_at: '2024-12-05 08:00:00'
    }
  ]
}

onMounted(() => {
  loadStats()
  loadTodayAppointments()
  loadHealthAlerts()
  initServiceChart()
  initCategoryChart()
})
</script>

<style scoped>
.dashboard {
  padding: 0;
}

.stats-row {
  margin-bottom: 20px;
}

.stat-card {
  cursor: pointer;
  transition: transform 0.3s;
}

.stat-card:hover {
  transform: translateY(-5px);
}

.stat-content {
  display: flex;
  align-items: center;
  gap: 20px;
}

.stat-icon {
  font-size: 48px;
}

.stat-value {
  font-size: 32px;
  font-weight: bold;
  margin-bottom: 8px;
}

.stat-label {
  color: #909399;
  font-size: 14px;
}

.elder-card .stat-icon {
  color: #409EFF;
}

.caregiver-card .stat-icon {
  color: #67C23A;
}

.appointment-card .stat-icon {
  color: #E6A23C;
}

.alert-card .stat-icon {
  color: #F56C6C;
}

.chart-row {
  margin-bottom: 20px;
}

.table-row {
  margin-bottom: 20px;
}
</style>