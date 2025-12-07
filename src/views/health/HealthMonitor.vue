<template>
  <div class="health-monitor">
    <el-card>
      <!-- 搜索栏 -->
      <el-form :inline="true" :model="searchForm">
        <el-form-item label="选择老人">
          <el-select
              v-model="searchForm.elderId"
              placeholder="请选择老人"
              filterable
              @change="handleElderChange"
              style="width: 250px;"
          >
            <el-option
                v-for="elder in elderList"
                :key="elder.elder_id"
                :label="`${elder.name} (${elder.phone})`"
                :value="elder.elder_id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="时间范围">
          <el-select v-model="searchForm.days" @change="loadHealthData" style="width: 150px;">
            <el-option label="最近7天" :value="7" />
            <el-option label="最近30天" :value="30" />
            <el-option label="最近90天" :value="90" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleAddRecord" :icon="Plus">
            添加记录
          </el-button>
          <el-button type="warning" @click="showAbnormalRecords">
            查看异常记录
          </el-button>
        </el-form-item>
      </el-form>

      <!-- 健康统计卡片 -->
      <el-row :gutter="20" v-if="statistics" class="statistics-row">
        <el-col :span="6">
          <div class="stat-box">
            <div class="stat-label">总记录数</div>
            <div class="stat-value">{{ statistics.total_records || 0 }}</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-box">
            <div class="stat-label">平均收缩压</div>
            <div class="stat-value">{{ statistics.avg_systolic ? statistics.avg_systolic.toFixed(1) : '-' }}</div>
            <div class="stat-unit">mmHg</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-box">
            <div class="stat-label">平均心率</div>
            <div class="stat-value">{{ statistics.avg_heart_rate ? statistics.avg_heart_rate.toFixed(1) : '-' }}</div>
            <div class="stat-unit">次/分</div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-box alert">
            <div class="stat-label">高血压次数</div>
            <div class="stat-value">{{ statistics.high_bp_count || 0 }}</div>
            <div class="stat-unit">{{ statistics.high_bp_rate || 0 }}%</div>
          </div>
        </el-col>
      </el-row>

      <!-- 图表区域 -->
      <el-row :gutter="20" class="chart-row" v-if="healthRecords.length > 0">
        <el-col :span="12">
          <div ref="bpChartRef" style="height: 350px;"></div>
        </el-col>
        <el-col :span="12">
          <div ref="hrChartRef" style="height: 350px;"></div>
        </el-col>
      </el-row>

      <!-- 提示信息 -->
      <el-empty
          v-if="!searchForm.elderId"
          description="请先选择老人查看健康数据"
          :image-size="150"
      />

      <el-empty
          v-else-if="!loading && healthRecords.length === 0"
          description="暂无健康记录"
          :image-size="150"
      />

      <!-- 记录表格 -->
      <el-table
          v-if="healthRecords.length > 0"
          :data="healthRecords"
          stripe
          v-loading="loading"
          class="record-table"
      >
        <el-table-column prop="measure_time" label="测量时间" width="180">
          <template #default="{ row }">
            {{ formatDateTime(row.measure_time) }}
          </template>
        </el-table-column>
        <el-table-column label="血压 (mmHg)" width="150">
          <template #default="{ row }">
            <span :class="{ 'abnormal': isAbnormalBP(row.systolic_pressure) }">
              {{ row.systolic_pressure }}/{{ row.diastolic_pressure }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="heart_rate" label="心率 (次/分)" width="120">
          <template #default="{ row }">
            <span :class="{ 'abnormal': isAbnormalHR(row.heart_rate) }">
              {{ row.heart_rate }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="blood_sugar" label="血糖 (mmol/L)" width="130">
          <template #default="{ row }">
            {{ row.blood_sugar || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="temperature" label="体温 (℃)" width="100">
          <template #default="{ row }">
            {{ row.temperature || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="notes" label="备注" show-overflow-tooltip />
        <el-table-column label="风险等级" width="120">
          <template #default="{ row }">
            <el-tag :type="getRiskLevelType(row.systolic_pressure)">
              {{ getRiskLevel(row.systolic_pressure) }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 添加记录对话框 -->
    <el-dialog
        v-model="dialogVisible"
        title="添加健康记录"
        width="500px"
        @close="resetRecordForm"
    >
      <el-form :model="recordForm" :rules="recordRules" ref="recordFormRef" label-width="120px">
        <el-form-item label="测量时间" prop="measure_time">
          <el-date-picker
              v-model="recordForm.measure_time"
              type="datetime"
              placeholder="选择日期时间"
              format="YYYY-MM-DD HH:mm"
              value-format="YYYY-MM-DD HH:mm:ss"
              style="width: 100%;"
          />
        </el-form-item>
        <el-form-item label="收缩压" prop="systolic_pressure">
          <el-input-number
              v-model="recordForm.systolic_pressure"
              :min="60"
              :max="250"
              style="width: 100%;"
          />
          <span class="unit">mmHg</span>
        </el-form-item>
        <el-form-item label="舒张压" prop="diastolic_pressure">
          <el-input-number
              v-model="recordForm.diastolic_pressure"
              :min="40"
              :max="150"
              style="width: 100%;"
          />
          <span class="unit">mmHg</span>
        </el-form-item>
        <el-form-item label="心率" prop="heart_rate">
          <el-input-number
              v-model="recordForm.heart_rate"
              :min="40"
              :max="200"
              style="width: 100%;"
          />
          <span class="unit">次/分</span>
        </el-form-item>
        <el-form-item label="血糖" prop="blood_sugar">
          <el-input-number
              v-model="recordForm.blood_sugar"
              :min="0"
              :max="30"
              :precision="1"
              :step="0.1"
              style="width: 100%;"
          />
          <span class="unit">mmol/L</span>
        </el-form-item>
        <el-form-item label="体温" prop="temperature">
          <el-input-number
              v-model="recordForm.temperature"
              :min="35"
              :max="42"
              :precision="1"
              :step="0.1"
              style="width: 100%;"
          />
          <span class="unit">℃</span>
        </el-form-item>
        <el-form-item label="备注" prop="notes">
          <el-input
              v-model="recordForm.notes"
              type="textarea"
              :rows="3"
              placeholder="请输入备注信息"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmitRecord" :loading="submitLoading">
          确定
        </el-button>
      </template>
    </el-dialog>

    <!-- 异常记录对话框 -->
    <el-dialog
        v-model="abnormalDialogVisible"
        title="异常血压记录"
        width="800px"
    >
      <el-table :data="abnormalRecords" stripe v-loading="abnormalLoading">
        <el-table-column prop="measure_time" label="测量时间" width="180">
          <template #default="{ row }">
            {{ formatDateTime(row.measure_time) }}
          </template>
        </el-table-column>
        <el-table-column prop="systolic_pressure" label="收缩压" width="100" />
        <el-table-column prop="diastolic_pressure" label="舒张压" width="100" />
        <el-table-column prop="heart_rate" label="心率" width="100" />
        <el-table-column prop="risk_level" label="风险等级" width="120">
          <template #default="{ row }">
            <el-tag :type="getRiskLevelType(row.systolic_pressure)">
              {{ row.risk_level }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="notes" label="备注" show-overflow-tooltip />
      </el-table>
      <el-empty
          v-if="!abnormalLoading && abnormalRecords.length === 0"
          description="暂无异常记录"
          :image-size="100"
      />
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, nextTick } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import * as echarts from 'echarts'
import dayjs from 'dayjs'
import { elderAPI } from '@/api/elder'
import { healthAPI } from '@/api/health'

const route = useRoute()

const elderList = ref([])
const searchForm = reactive({
  elderId: null,
  days: 30
})

const healthRecords = ref([])
const statistics = ref(null)
const loading = ref(false)

const bpChartRef = ref(null)
const hrChartRef = ref(null)
let bpChart = null
let hrChart = null

const dialogVisible = ref(false)
const submitLoading = ref(false)
const recordFormRef = ref(null)

const recordForm = reactive({
  measure_time: '',
  systolic_pressure: null,
  diastolic_pressure: null,
  heart_rate: null,
  blood_sugar: null,
  temperature: null,
  notes: ''
})

const recordRules = {
  measure_time: [{ required: true, message: '请选择测量时间', trigger: 'change' }],
  systolic_pressure: [{ required: true, message: '请输入收缩压', trigger: 'blur' }],
  diastolic_pressure: [{ required: true, message: '请输入舒张压', trigger: 'blur' }],
  heart_rate: [{ required: true, message: '请输入心率', trigger: 'blur' }]
}

const abnormalDialogVisible = ref(false)
const abnormalRecords = ref([])
const abnormalLoading = ref(false)

const formatDateTime = (datetime) => {
  return dayjs(datetime).format('YYYY-MM-DD HH:mm')
}

const isAbnormalBP = (systolic) => {
  return systolic > 140 || systolic < 90
}

const isAbnormalHR = (heartRate) => {
  return heartRate > 100 || heartRate < 60
}

const getRiskLevel = (systolic) => {
  if (systolic >= 180) return '高危'
  if (systolic >= 160) return '3级高血压'
  if (systolic >= 140) return '轻度高血压'
  return '正常'
}

const getRiskLevelType = (systolic) => {
  if (systolic >= 180) return 'danger'
  if (systolic >= 160) return 'danger'
  if (systolic >= 140) return 'warning'
  return 'success'
}

// 加载老人列表
const loadElderList = async () => {
  try {
    const res = await elderAPI.getList({ pageSize: 1000 })
    elderList.value = res.data.list

    // 如果URL有elderId参数，自动选中
    if (route.query.elderId) {
      searchForm.elderId = parseInt(route.query.elderId)
      handleElderChange()
    }
  } catch (error) {
    ElMessage.error('加载老人列表失败')
  }
}

// 老人切换
const handleElderChange = () => {
  if (searchForm.elderId) {
    loadHealthData()
  }
}

// 加载健康数据
const loadHealthData = async () => {
  if (!searchForm.elderId) {
    ElMessage.warning('请先选择老人')
    return
  }

  loading.value = true
  try {
    // 加载记录列表
    const recordsRes = await healthAPI.getRecords(searchForm.elderId, {
      days: searchForm.days
    })
    healthRecords.value = recordsRes.data

    // 加载统计数据
    const statsRes = await healthAPI.getStatistics(searchForm.elderId, searchForm.days)
    statistics.value = statsRes.data

    // 更新图表
    await nextTick()
    updateCharts()
  } catch (error) {
    ElMessage.error('加载健康数据失败')
  } finally {
    loading.value = false
  }
}

// 更新图表
const updateCharts = () => {
  if (!healthRecords.value.length) return

  const times = healthRecords.value.map(r => dayjs(r.measure_time).format('MM-DD HH:mm')).reverse()
  const systolic = healthRecords.value.map(r => r.systolic_pressure).reverse()
  const diastolic = healthRecords.value.map(r => r.diastolic_pressure).reverse()
  const heartRates = healthRecords.value.map(r => r.heart_rate).reverse()

  // 血压图表
  if (!bpChart) {
    bpChart = echarts.init(bpChartRef.value)
  }

  bpChart.setOption({
    title: { text: '血压趋势' },
    tooltip: { trigger: 'axis' },
    legend: { data: ['收缩压', '舒张压'] },
    xAxis: {
      type: 'category',
      data: times,
      axisLabel: { rotate: 45, interval: 0 }
    },
    yAxis: { type: 'value', name: 'mmHg' },
    series: [
      {
        name: '收缩压',
        type: 'line',
        data: systolic,
        itemStyle: { color: '#F56C6C' },
        markLine: {
          data: [{ yAxis: 140, label: { formatter: '高压线140' } }]
        }
      },
      {
        name: '舒张压',
        type: 'line',
        data: diastolic,
        itemStyle: { color: '#409EFF' }
      }
    ]
  })

  // 心率图表
  if (!hrChart) {
    hrChart = echarts.init(hrChartRef.value)
  }

  hrChart.setOption({
    title: { text: '心率趋势' },
    tooltip: { trigger: 'axis' },
    legend: { data: ['心率'] },
    xAxis: {
      type: 'category',
      data: times,
      axisLabel: { rotate: 45, interval: 0 }
    },
    yAxis: { type: 'value', name: '次/分' },
    series: [
      {
        name: '心率',
        type: 'line',
        data: heartRates,
        itemStyle: { color: '#67C23A' },
        markLine: {
          data: [
            { yAxis: 100, label: { formatter: '上限100' } },
            { yAxis: 60, label: { formatter: '下限60' } }
          ]
        }
      }
    ]
  })
}

// 添加记录
const handleAddRecord = () => {
  if (!searchForm.elderId) {
    ElMessage.warning('请先选择老人')
    return
  }

  resetRecordForm()
  recordForm.measure_time = dayjs().format('YYYY-MM-DD HH:mm:ss')
  dialogVisible.value = true
}

// 提交记录
const handleSubmitRecord = async () => {
  await recordFormRef.value.validate()
  submitLoading.value = true

  try {
    await healthAPI.addRecord({
      elder_id: searchForm.elderId,
      ...recordForm
    })

    ElMessage.success('添加成功')
    dialogVisible.value = false
    loadHealthData()
  } catch (error) {
    ElMessage.error('添加失败')
  } finally {
    submitLoading.value = false
  }
}

// 重置表单
const resetRecordForm = () => {
  Object.assign(recordForm, {
    measure_time: '',
    systolic_pressure: null,
    diastolic_pressure: null,
    heart_rate: null,
    blood_sugar: null,
    temperature: null,
    notes: ''
  })
  recordFormRef.value?.clearValidate()
}

// 查看异常记录
const showAbnormalRecords = async () => {
  if (!searchForm.elderId) {
    ElMessage.warning('请先选择老人')
    return
  }

  abnormalLoading.value = true
  abnormalDialogVisible.value = true

  try {
    const res = await healthAPI.getAbnormalRecords(searchForm.elderId, searchForm.days, 140)
    abnormalRecords.value = res.data
  } catch (error) {
    ElMessage.error('加载异常记录失败')
  } finally {
    abnormalLoading.value = false
  }
}

onMounted(() => {
  loadElderList()
})
</script>

<style scoped>
.health-monitor {
  padding: 0;
}

.statistics-row {
  margin: 20px 0;
}

.stat-box {
  text-align: center;
  padding: 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-radius: 8px;
  transition: transform 0.3s;
}

.stat-box:hover {
  transform: translateY(-5px);
}

.stat-box.alert {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.stat-label {
  font-size: 14px;
  margin-bottom: 10px;
  opacity: 0.9;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  margin-bottom: 5px;
}

.stat-unit {
  font-size: 12px;
  opacity: 0.8;
}

.chart-row {
  margin: 20px 0;
}

.record-table {
  margin-top: 20px;
}

.abnormal {
  color: #F56C6C;
  font-weight: bold;
}

.unit {
  margin-left: 8px;
  color: #909399;
}
</style>