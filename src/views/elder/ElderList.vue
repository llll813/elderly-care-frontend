<template>
  <div class="elder-list">
    <el-card>
      <!-- 搜索栏 -->
      <el-form :inline="true" :model="searchForm">
        <el-form-item label="姓名">
          <el-input
              v-model="searchForm.name"
              placeholder="请输入姓名"
              clearable
          />
        </el-form-item>
        <el-form-item label="电话">
          <el-input
              v-model="searchForm.phone"
              placeholder="请输入电话"
              clearable
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch" :icon="Search">
            搜索
          </el-button>
          <el-button @click="handleReset">重置</el-button>
          <el-button type="success" @click="handleAdd" :icon="Plus">
            新增老人
          </el-button>
        </el-form-item>
      </el-form>

      <!-- 表格 -->
      <el-table
          :data="tableData"
          stripe
          v-loading="loading"
          @row-click="handleRowClick"
      >
        <el-table-column prop="elder_id" label="ID" width="80" />
        <el-table-column prop="name" label="姓名" width="100" />
        <el-table-column prop="gender" label="性别" width="80" />
        <el-table-column prop="age" label="年龄" width="80">
          <template #default="{ row }">
            {{ calculateAge(row.birth_date) }}岁
          </template>
        </el-table-column>
        <el-table-column prop="phone" label="联系电话" width="130" />
        <el-table-column prop="emergency_contact" label="紧急联系人" width="120" />
        <el-table-column prop="emergency_phone" label="紧急联系电话" width="130" />
        <el-table-column prop="chronic_disease" label="慢性病" show-overflow-tooltip />
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button
                type="primary"
                size="small"
                @click.stop="handleView(row)"
                :icon="View"
            >
              查看
            </el-button>
            <el-button
                type="warning"
                size="small"
                @click.stop="handleEdit(row)"
                :icon="Edit"
            >
              编辑
            </el-button>
            <el-button
                type="danger"
                size="small"
                @click.stop="handleDelete(row)"
                :icon="Delete"
            >
              删除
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
        <el-form-item label="姓名" prop="name">
          <el-input v-model="form.name" placeholder="请输入姓名" />
        </el-form-item>
        <el-form-item label="性别" prop="gender">
          <el-radio-group v-model="form.gender">
            <el-radio label="男">男</el-radio>
            <el-radio label="女">女</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="出生日期" prop="birth_date">
          <el-date-picker
              v-model="form.birth_date"
              type="date"
              placeholder="选择日期"
              format="YYYY-MM-DD"
              value-format="YYYY-MM-DD"
              style="width: 100%;"
          />
        </el-form-item>
        <el-form-item label="联系电话" prop="phone">
          <el-input v-model="form.phone" placeholder="请输入联系电话" />
        </el-form-item>
        <el-form-item label="紧急联系人" prop="emergency_contact">
          <el-input v-model="form.emergency_contact" placeholder="请输入紧急联系人" />
        </el-form-item>
        <el-form-item label="紧急联系电话" prop="emergency_phone">
          <el-input v-model="form.emergency_phone" placeholder="请输入紧急联系电话" />
        </el-form-item>
        <el-form-item label="居住地址" prop="address">
          <el-input
              v-model="form.address"
              type="textarea"
              placeholder="请输入居住地址"
          />
        </el-form-item>
        <el-form-item label="过敏史" prop="allergy_history">
          <el-input
              v-model="form.allergy_history"
              type="textarea"
              placeholder="请输入过敏史"
          />
        </el-form-item>
        <el-form-item label="慢性病" prop="chronic_disease">
          <el-input
              v-model="form.chronic_disease"
              placeholder="请输入慢性病(逗号分隔)"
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
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Plus, View, Edit, Delete } from '@element-plus/icons-vue'
import { elderAPI } from '@/api/elder'
import dayjs from 'dayjs'

const router = useRouter()

const searchForm = reactive({
  name: '',
  phone: ''
})

const tableData = ref([])
const loading = ref(false)

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const dialogVisible = ref(false)
const dialogTitle = ref('新增老人')
const submitLoading = ref(false)
const formRef = ref(null)

const form = reactive({
  elder_id: null,
  name: '',
  gender: '男',
  birth_date: '',
  phone: '',
  emergency_contact: '',
  emergency_phone: '',
  address: '',
  allergy_history: '',
  chronic_disease: ''
})

const rules = {
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  gender: [{ required: true, message: '请选择性别', trigger: 'change' }],
  birth_date: [{ required: true, message: '请选择出生日期', trigger: 'change' }],
  phone: [
    { required: true, message: '请输入联系电话', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
  ]
}

// 计算年龄
const calculateAge = (birthDate) => {
  return dayjs().diff(dayjs(birthDate), 'year')
}

// 加载列表数据
const loadData = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      pageSize: pagination.pageSize,
      ...searchForm
    }
    const res = await elderAPI.getList(params)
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
  searchForm.name = ''
  searchForm.phone = ''
  handleSearch()
}

// 新增
const handleAdd = () => {
  dialogTitle.value = '新增老人'
  resetForm()
  dialogVisible.value = true
}

// 查看
const handleView = (row) => {
  router.push(`/elders/${row.elder_id}`)
}

// 编辑
const handleEdit = (row) => {
  dialogTitle.value = '编辑老人'
  Object.assign(form, row)
  dialogVisible.value = true
}

// 删除
const handleDelete = (row) => {
  ElMessageBox.confirm('确定要删除该老人档案吗？', '提示', {
    type: 'warning'
  }).then(async () => {
    try {
      await elderAPI.delete(row.elder_id)
      ElMessage.success('删除成功')
      loadData()
    } catch (error) {
      ElMessage.error('删除失败')
    }
  }).catch(() => {})
}

// 提交表单
const handleSubmit = async () => {
  await formRef.value.validate()

  submitLoading.value = true
  try {
    if (form.elder_id) {
      await elderAPI.update(form.elder_id, form)
      ElMessage.success('更新成功')
    } else {
      await elderAPI.createProfile(form)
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

// 关闭对话框
const handleDialogClose = () => {
  formRef.value?.resetFields()
  resetForm()
}

// 重置表单
const resetForm = () => {
  Object.assign(form, {
    elder_id: null,
    name: '',
    gender: '男',
    birth_date: '',
    phone: '',
    emergency_contact: '',
    emergency_phone: '',
    address: '',
    allergy_history: '',
    chronic_disease: ''
  })
}

// 行点击
const handleRowClick = (row) => {
  handleView(row)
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
})
</script>

<style scoped>
.elder-list {
  padding: 0;
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

:deep(.el-table__row) {
  cursor: pointer;
}
</style>