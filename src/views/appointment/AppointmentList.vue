<template>
  <div class="appointment-list">
    <el-card>
      <!-- 搜索栏 -->
      <el-form :inline="true" :model="searchForm">
        <el-form-item label="老人姓名">
          <el-input
              v-model="searchForm.elderName"
              placeholder="请输入老人姓名"
              clearable
          />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" clearable placeholder="请选择状态">
            <el-option label="待服务" value="待服务" />
            <el-option label="服务中" value="服务中" />
            <el-option label="已完成" value="已完成" />
            <el-option label="已取消" value="已取消" />
          </el-select>
        </el-form-item>
        <el-form-item label="预约时间">
          <el-date-picker
              v-model="searchForm.dateRange"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch" :icon="Search">
            搜索
          </el-button>
          <el-button @click="handleReset">重置</el-button>
          <el-button type="success" @click="handleCreate" :icon="Plus">
            新建预约
          </el-button>
        </el-form-item>
      </el-form>

      <!-- 表格 -->
      <el-table :data="tableData" stripe v-loading="loading">
        <el-table-column prop="appointment_id" label="预约ID" width="100" />
        <el-table-column prop="elder_name" label="老人姓名" width="100" />
        <el-table-column prop="elder_phone" label="联系电话" width="130" />
        <el-table-column prop="service_name" label="服务项目" width="150" />
        <el-table-column prop="category" label="服务类别" width="120" />
        <el-table-column prop="caregiver_name" label="护工" width="100">
          <template #default="{ row }">
            {{ row.caregiver_name }}
            <el-rate
                v-model="row.caregiver_rating"
                disabled
                show-score
                text-color="#ff9900"
                score-template="{value}"
                style="display: inline-block; margin-left: 5px;"
            />
          </template>
        </el-table-column>
        <el-table-column prop="appointment_time" label="预约时间" width="180">
          <template #default="{ row }">
            {{ formatDateTime(row.appointment_time) }}
          </template>
        </el-table-column>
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
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button
                v-if="row.status === '待服务'"
                type="primary"
                size="small"
                @click="handleStart(row)"
            >
              开始服务
            </el-button>
            <el-button
                v-if="row.status === '服务中'"
                type="success"
                size="small"
                @click="handleComplete(row)"
            >
              完成服务
            </el-button>
            <el-button
                v-if="['待服务', '服务中'].includes(row.status)"
                type="danger"
                size="small"
                @click="handleCancel(row)"
            >
              取消
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination">
        <el-pagination
            v-model:current-page="pagination.page"
            v-model:page-size="pagination.pageSize"
            :page-sizes="[10, 20, 50, 100]"
            :total="pagination.total"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleSizeChange"
            @current-change="handlePageChange"
        />
      </div>
    </el-card>

    <!-- 新建预约对话框 -->
    <el-dialog
        v-model="dialogVisible"
        title="新建预约"
        width="600px"
    >
      <el-form :model="appointmentForm" :rules="appointmentRules" ref="formRef" label-width="120px">
        <el-form-item label="选择老人" prop="elder_id">
          <el-select
              v-model="appointmentForm.elder_id"
              filterable
              placeholder="请选择老人"
              style="width: 100%;"
          >
            <el-option
                v-for="elder in elderList"
                :key="elder.elder_id"
                :label="`${elder.name} (${elder.phone})`"
                :value="elder.elder_id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="选择服务" prop="service_id">
          <el-select
              v-model="appointmentForm.service_id"
              placeholder="请选择服务项目"
              style="width: 100%;"
              @change="handleServiceChange"
          >
            <el-option
                v-for="service in serviceList"
                :key="service.service_id"
                :label="`${service.service_name} (¥${service.standard_price})`"
                :value="service.service_id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="选择护工" prop="caregiver_id">
          <el-select
              v-model="appointmentForm.caregiver_id"
              placeholder="请选择护工"
              style="width: 100%;"
          >
            <el-option
                v-for="caregiver in caregiverList"
                :key="caregiver.caregiver_id"
                :label="`${caregiver.name} (${caregiver.skills}) - 评分: ${caregiver.rating}`"
                :value="caregiver.caregiver_id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="预约时间" prop="appointment_time">
          <el-date-picker
              v-model="appointmentForm.appointment_time"
              type="datetime"
              placeholder="选择预约时间"
              format="YYYY-MM-DD HH:mm"
              value-format="YYYY-MM-DD HH:mm:ss"
              style="width: 100%;"
          />
        </el-form-item>
        <el-form-item label="费用" prop="actual_fee">
          <el-input-number
              v-model="appointmentForm.actual_fee"
              :min="0"
              :precision="2"
              style="width: 100%;"
          />
        </el-form-item>
        <el-form-item label="备注" prop="notes">
          <el-input
              v-model="appointmentForm.notes"
              type="textarea"
              :rows="3"
              placeholder="请输入备注信息"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitLoading">
          确定
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Plus } from '@element-plus/icons-vue'
import dayjs from 'dayjs'
import { appointmentAPI } from '@/api/appointment'
import { elderAPI } from '@/api/elder'
import { serviceAPI } from '@/api/service'
import { caregiverAPI } from '@/api/caregiver'

const route = useRoute()

const searchForm = reactive({
  elderName: '',
  status: '',
  dateRange: []
})

const tableData = ref([])
const loading = ref(false)

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const dialogVisible = ref(false)
const submitLoading = ref(false)
const formRef = ref(null)

const elderList = ref([])
const serviceList = ref([])
const caregiverList = ref([])

const appointmentForm = reactive({
  elder_id: null,
  service_id: null,
  caregiver_id: null,
  appointment_time: '',
  actual_fee: 0,
  notes: ''
})

const appointmentRules = {
  elder_id: [{ required: true, message: '请选择老人', trigger: 'change' }],
  service_id: [{ required: true, message: '请选择服务项目', trigger: 'change' }],
  caregiver_id: [{ required: true, message: '请选择护工', trigger: 'change' }],
  appointment_time: [{ required: true, message: '请选择预约时间', trigger: 'change' }]
}

const formatDateTime = (datetime) => {
  return dayjs(datetime).format('YYYY-MM-DD HH:mm')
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

// 加载预约列表
const loadData = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      pageSize: pagination.pageSize,
      ...searchForm
    }

    const res = await appointmentAPI.getList(params)
    tableData.value = res.data.list
    pagination.total = res.data.total
  } catch (error) {
    ElMessage.error('加载数据失败')
  } finally {
    loading.value = false
  }
}

// 搜索
const handleSearch = () => {
  pagination.page = 1
  loadData()
}

// 重置
const handleReset = () => {
  Object.assign(searchForm, {
    elderName: '',
    status: '',
    dateRange: []
  })
  handleSearch()
}

// 新建预约
const handleCreate = () => {
  resetForm()

  // 如果URL有elderId参数,自动选中
  if (route.query.elderId) {
    appointmentForm.elder_id = parseInt(route.query.elderId)
  }

  dialogVisible.value = true
}

// 服务变更时更新费用
const handleServiceChange = (serviceId) => {
  const service = serviceList.value.find(s => s.service_id === serviceId)
  if (service) {
    appointmentForm.actual_fee = service.standard_price
  }
}

// 开始服务
const handleStart = async (row) => {
  try {
    await appointmentAPI.updateStatus(row.appointment_id, '服务中')
    ElMessage.success('服务已开始')
    loadData()
  } catch (error) {
    ElMessage.error('操作失败')
  }
}

// 完成服务
const handleComplete = async (row) => {
  try {
    await appointmentAPI.updateStatus(row.appointment_id, '已完成')
    ElMessage.success('服务已完成')
    loadData()
  } catch (error) {
    ElMessage.error('操作失败')
  }
}

// 取消预约
const handleCancel = (row) => {
  ElMessageBox.confirm('确定要取消此预约吗?', '提示', {
    type: 'warning'
  }).then(async () => {
    try {
      await appointmentAPI.cancel(row.appointment_id)
      ElMessage.success('已取消预约')
      loadData()
    } catch (error) {
      ElMessage.error('操作失败')
    }
  }).catch(() => {})
}

// 提交表单
const handleSubmit = async () => {
  await formRef.value.validate()
  submitLoading.value = true

  try {
    await appointmentAPI.create(appointmentForm)
    ElMessage.success('创建成功')
    dialogVisible.value = false
    loadData()
  } catch (error) {
    ElMessage.error('创建失败')
  } finally {
    submitLoading.value = false
  }
}

// 重置表单
const resetForm = () => {
  Object.assign(appointmentForm, {
    elder_id: null,
    service_id: null,
    caregiver_id: null,
    appointment_time: '',
    actual_fee: 0,
    notes: ''
  })
}

// 加载下拉选项
const loadOptions = async () => {
  try {
    const [eldersRes, servicesRes, caregiversRes] = await Promise.all([
      elderAPI.getList({ pageSize: 1000 }),
      serviceAPI.getList({ is_active: 1 }),
      caregiverAPI.getPublicList()
    ])

    elderList.value = eldersRes.data.list
    serviceList.value = servicesRes.data.list
    caregiverList.value = caregiversRes.data
  } catch (error) {
    ElMessage.error('加载选项失败')
  }
}

// 分页
const handlePageChange = (page) => {
  pagination.page = page
  loadData()
}

const handleSizeChange = (size) => {
  pagination.pageSize = size
  pagination.page = 1
  loadData()
}

onMounted(() => {
  loadData()
  loadOptions()
})
</script>

<style scoped>
.appointment-list {
  padding: 0;
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>