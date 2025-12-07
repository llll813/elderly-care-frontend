<template>
  <div class="service-list">
    <el-card>
      <el-form :inline="true" :model="searchForm">
        <el-form-item label="服务名称">
          <el-input
              v-model="searchForm.serviceName"
              placeholder="请输入服务名称"
              clearable
          />
        </el-form-item>
        <el-form-item label="服务类别">
          <el-select v-model="searchForm.category" clearable placeholder="请选择类别">
            <el-option label="个人护理" value="个人护理" />
            <el-option label="家政服务" value="家政服务" />
            <el-option label="医疗护理" value="医疗护理" />
            <el-option label="医疗陪护" value="医疗陪护" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch" :icon="Search">
            搜索
          </el-button>
          <el-button @click="handleReset">重置</el-button>
          <el-button type="success" @click="handleAdd" :icon="Plus">
            新增服务
          </el-button>
        </el-form-item>
      </el-form>

      <el-table :data="tableData" stripe v-loading="loading">
        <el-table-column prop="service_id" label="服务ID" width="100" />
        <el-table-column prop="service_name" label="服务名称" width="180" />
        <el-table-column prop="category" label="服务类别" width="120" />
        <el-table-column prop="description" label="服务描述" show-overflow-tooltip />
        <el-table-column prop="standard_price" label="标准价格" width="120">
          <template #default="{ row }">
            ¥{{ row.standard_price }}
          </template>
        </el-table-column>
        <el-table-column prop="duration_minutes" label="时长(分钟)" width="120" />
        <el-table-column prop="is_active" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.is_active ? 'success' : 'info'">
              {{ row.is_active ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="warning" size="small" @click="handleEdit(row)">
              编辑
            </el-button>
            <el-button
                :type="row.is_active ? 'danger' : 'success'"
                size="small"
                @click="handleToggleStatus(row)"
            >
              {{ row.is_active ? '禁用' : '启用' }}
            </el-button>
          </template>
        </el-table-column>
      </el-table>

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

    <!-- 新增/编辑对话框 -->
    <el-dialog
        v-model="dialogVisible"
        :title="dialogTitle"
        width="600px"
        @close="handleDialogClose"
    >
      <el-form
          :model="form"
          :rules="rules"
          ref="formRef"
          label-width="120px"
      >
        <el-form-item label="服务名称" prop="service_name">
          <el-input v-model="form.service_name" placeholder="请输入服务名称" />
        </el-form-item>
        <el-form-item label="服务类别" prop="category">
          <el-select v-model="form.category" placeholder="请选择类别" style="width: 100%;">
            <el-option label="个人护理" value="个人护理" />
            <el-option label="家政服务" value="家政服务" />
            <el-option label="医疗护理" value="医疗护理" />
            <el-option label="医疗陪护" value="医疗陪护" />
          </el-select>
        </el-form-item>
        <el-form-item label="服务描述" prop="description">
          <el-input
              v-model="form.description"
              type="textarea"
              :rows="3"
              placeholder="请输入服务描述"
          />
        </el-form-item>
        <el-form-item label="标准价格" prop="standard_price">
          <el-input-number
              v-model="form.standard_price"
              :min="0"
              :precision="2"
              style="width: 100%;"
          />
        </el-form-item>
        <el-form-item label="服务时长" prop="duration_minutes">
          <el-input-number
              v-model="form.duration_minutes"
              :min="10"
              :step="10"
              style="width: 100%;"
          />
          <span style="margin-left: 10px;">分钟</span>
        </el-form-item>
        <el-form-item label="是否启用" prop="is_active">
          <el-switch v-model="form.is_active" />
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
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Plus } from '@element-plus/icons-vue'
import { serviceAPI } from '@/api/service'

const searchForm = reactive({
  serviceName: '',
  category: ''
})

const tableData = ref([])
const loading = ref(false)

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const dialogVisible = ref(false)
const dialogTitle = ref('新增服务')
const submitLoading = ref(false)
const formRef = ref(null)

const form = reactive({
  service_id: null,
  service_name: '',
  category: '',
  description: '',
  standard_price: 0,
  duration_minutes: 60,
  is_active: true
})

const rules = {
  service_name: [{ required: true, message: '请输入服务名称', trigger: 'blur' }],
  category: [{ required: true, message: '请选择服务类别', trigger: 'change' }],
  standard_price: [{ required: true, message: '请输入标准价格', trigger: 'blur' }],
  duration_minutes: [{ required: true, message: '请输入服务时长', trigger: 'blur' }]
}

const loadData = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      pageSize: pagination.pageSize,
      ...searchForm
    }
    const res = await serviceAPI.getList(params)
    tableData.value = res.data.list
    pagination.total = res.data.total
  } catch (error) {
    ElMessage.error('加载数据失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  loadData()
}

const handleReset = () => {
  searchForm.serviceName = ''
  searchForm.category = ''
  handleSearch()
}

const handleAdd = () => {
  dialogTitle.value = '新增服务'
  resetForm()
  dialogVisible.value = true
}

const handleEdit = (row) => {
  dialogTitle.value = '编辑服务'
  Object.assign(form, row)
  dialogVisible.value = true
}

const handleToggleStatus = async (row) => {
  const action = row.is_active ? '禁用' : '启用'
  ElMessageBox.confirm(`确定要${action}该服务吗？`, '提示', {
    type: 'warning'
  }).then(async () => {
    try {
      await serviceAPI.update(row.service_id, {
        ...row,
        is_active: !row.is_active
      })
      ElMessage.success(`${action}成功`)
      loadData()
    } catch (error) {
      ElMessage.error(`${action}失败`)
    }
  }).catch(() => {})
}

const handleSubmit = async () => {
  await formRef.value.validate()

  submitLoading.value = true
  try {
    if (form.service_id) {
      await serviceAPI.update(form.service_id, form)
      ElMessage.success('更新成功')
    } else {
      await serviceAPI.create(form)
      ElMessage.success('创建成功')
    }
    dialogVisible.value = false
    loadData()
  } catch (error) {
    ElMessage.error('操作失败')
  } finally {
    submitLoading.value = false
  }
}

const handleDialogClose = () => {
  formRef.value?.resetFields()
  resetForm()
}

const resetForm = () => {
  Object.assign(form, {
    service_id: null,
    service_name: '',
    category: '',
    description: '',
    standard_price: 0,
    duration_minutes: 60,
    is_active: true
  })
}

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
})
</script>

<style scoped>
.service-list {
  padding: 0;
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>