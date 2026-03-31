# PAGE SPEC: 家长/学生端页面规格定义

---

## 1. 家长端首页/选餐日历 (`calendar_home`)

**目的**: 首页提供“今日卡片”极速订餐，默认周视图，支持横向套餐对比以及显性的批量选餐模式
**路径**: `/parent/calendar`

### 组件 (Components)
- `today_shortcut_card`: 今日卡片（高频：展示今日餐单+一键订餐）
- `today_meal_switcher`: 当日多个同餐段排餐时，左右切换选餐
- `meal_compare_modal`: 极速流：点击/长按弹出 2-3 个套餐的核心对比列表
- `week_month_view_toggle`: 视图切换：默认展示周视图，可切换为月视图
- `semantic_calendar_grid`: 状态网格（✔️ 已订 / ❗ 未订 / 🔒 已截止提示，选中带显眼多选色及标记）
- `session_blocks_preview`: 分餐段内容预览
- `batch_action_entry_btn`: 周视图下方的显式“批量选餐”入口大按钮

### 动作 (Actions)
- `open_compare_modal`: 触发套餐对比
- `open_single_day_modal`: 点击单日操作
- `click_batch_entry`: 进入多选模式
- `toggle_batch_selection`: 选中/反选日期（带底色与数字累计标记）
- `open_batch_submit_modal`: 开启提交确认

---

## 2. 订餐提交确认弹窗 (`order_submit_modal`)

**目的**: 家长订餐的临门一脚。支持单日/批量合并展示，提供一键换餐及特殊餐轻量确认
**路径**: `/parent/order_submit`

### 组件 (Components)
- `batch_meal_detail_list`: 单/多日餐品列表
- `batch_quick_replace_bar`: 一键将勾选天数全部替换为特定套餐
- `single_day_remove_btn`: 批量模式下支持单天剔除
- `lightweight_special_meal_tooltip_and_checkbox`: 避免强阻断，改为轻量浮出提示 + 知情勾选确认
- `warning_capacity_out`: 库存售罄/余额不足警告
- `price_summary_and_pay_button`: 汇总与支付

### 动作 (Actions)
- `remove_single_day_meal`: 剔除单天
- `confirm_special_risk`: 确认特殊餐知情
- `submit_orders`: 最终提交

---

## 3. 订单中心/记录列表 (`my_orders`)

**目的**: 查看历史和未来订餐记录，并在时效截单前执行自主退单动作
**路径**: `/parent/orders`

---

## 4. 个人账单/消费分析 (`my_bills`)

**目的**: 首页之外的高频核对点。提供月度消费统计图表、明细导出以及未订天数警示
**路径**: `/parent/bills`

### 组件 (Components)
- `monthly_stats_chart`: 消费分布环形/直方图
- `unordered_days_warning`: 高亮警示“本月有 X 天未发生订餐记录”
- `export_bill_button`: 账单导出
- `total_amount_summary`: 金额统计看板
