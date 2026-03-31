# PAGE SPEC: 老师/管理员端页面规格定义

---

## 1. 套餐库列表管理 (`meal_library_list`)

**目的**: 维护规范化的基础套餐库（抽象物料管理，与时间调度解耦）
**路径**: `/teacher/meal_library`

### 组件 (Components)
- `search_bar`: 搜索框
- `meal_session_filter`: 按餐段筛选套餐列表
- `create_meal_button`: 创建套餐按钮
- `meal_item_card`: 套餐项目卡片
- `tag_display`: 标签展示
- `empty_placeholder`: 兜底：暂无套餐占位图
- `retry_button`: 兜底：加载失败重试按钮

### 状态 (States)
- `loading`: 加载中
- `load_failed`: 数据加载异常
- `list_idle`: 列表空闲

### 动作 (Actions)
- `retry_load`: 异常重试
- `search_meal`: 搜索套餐
- `filter_by_session`: 按餐段筛选
- `click_create`: 点击创建
- `click_edit`: 点击编辑
- `click_delete`: 点击删除

---

## 2. 套餐编辑详情 (`meal_library_detail`)

**目的**: 添加或编辑自定义基础套餐内容（定义物料属性、成本与特殊标记）
**路径**: `/teacher/meal_library/edit`

### 组件 (Components)
- `meal_cover_image_uploader`: 封面图上传
- `meal_name_input`: 套餐名称输入
- `meal_price_input`: 价格输入
- `default_session_selector`: 选择默认所属的餐段(早/中/晚)
- `special_meal_tag_selector`: 显式标记过敏/清真等特殊餐，向下继承关系
- `save_button`: 保存按钮

### 动作 (Actions)
- `upload_image`: 上传图片
- `select_default_session`: 应用默认餐段
- `select_tag`: 标记特殊标签
- `save_meal`: 执行保存

---

## 3. 排餐日历主视图 (`schedule_calendar_view`)

**目的**: 重构后的轻量级视图。只展示日历与已有排餐，供快速发布、撤回与开启深度编辑
**路径**: `/teacher/meal_schedule`

### 组件 (Components)
- `year_month_selector`: 支持自由切换年月日
- `session_tabs_selector`: 早/中/晚 餐段切换
- `calendar_day_grid`: 日历网格
- `publish_control_bar`: 控制发布范围（选定/全月）和紧急撤销
- `advance_tools_entrance`: 指向高级循环模板页的收敛入口

### 动作 (Actions)
- `open_edit_drawer`: 点选某天激活该天的编辑抽屉
- `jump_advance_tools`: 跳转至专用的高级工具页面
- `publish_schedule`: 将暂存的排布公开发布
- `emergency_unpublish`: 异常兜底：紧急撤回已发布的菜单

---

## 4. 排餐单点配置抽屉 (`schedule_edit_drawer`)

**目的**: 点入特定日期触发的核心配置。处理具体日期和指定餐段的绑定（限制、死线、库存、临时创建餐品）
**路径**: `/teacher/meal_schedule/edit_drawer`

### 组件 (Components)
- `drawer_header`: 抽屉头部
- `meal_picker_from_library`: 从库中选套餐
- `quick_create_meal_btn`: [响应更新] 临时创建餐品并同步至基础套餐库
- `deadline_time_picker`: 截止时间选择
- `capacity_input_field`: 录入最大可提供份数(库存配额)
- `special_capacity_note`: 特殊餐容量配额限制
- `save_changes_btn`: 保存更改

### 动作 (Actions)
- `pick_meal`: 选餐
- `quick_create_meal`: [响应更新] 触发临时创建表单
- `configure_deadline_and_capacity`: 配置限制
- `save_to_current_date`: 保存到当天

---

## 5. 高级排餐工具台 (`advanced_schedule_tools`)

**目的**: 处理复杂度极高的批操作（周模板、全月复制、跨月导入），避免主日历页面臃肿
**路径**: `/teacher/meal_schedule/advanced_tools`

### 组件 (Components)
- `history_importer_tool`: 历史导入
- `cyclic_template_tool`: 周期模板
- `batch_deadline_overrider`: 批量截止时间重置
- `apply_and_review_btn`: 应用并预览

---

## 6. 订单看板与管理 (`order_dashboard`)

**目的**: 按餐段、班级、学员维度精准追踪订餐情况，监控库存，支持导出与代订
**路径**: `/teacher/dashboard`

### 组件 (Components)
- `year_month_date_selector`: 时光机选择器
- `class_filter`: 按班级筛选
- `student_search_bar`: 按姓名查找学员
- `session_tabs_selector`: 按餐段切换
- `special_meal_filter`: 筛选特殊餐
- `capacity_warning_tips`: 库存报警提示
- `student_order_list`: 学员订单列表
- `proxy_action_buttons`: 代订/退按钮
- `export_button`: 导出按钮

---

## 7. 账务管理与导出中心 (`bill_management`)

**目的**: 财务视角。按时间、班级、学员查看消费汇总，生成对账单并一键导出
**路径**: `/teacher/bills`
