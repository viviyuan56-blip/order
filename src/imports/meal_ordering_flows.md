# FLOW SPEC: 智托侠订餐系统核心业务流程

## 1. 老师排餐与发布工作流 (`teacher_meal_scheduling_flow`)

**触发**: 老师进入 `/teacher/meal_schedule` 页面

| 步骤 | 动作 | 描述 |
| :--- | :--- | :--- |
| 1 | **view_calendar** | 查看当前月份指定餐段（如午餐）的日历排队概况 |
| 2 | **click_unassigned_date** | 点击尚无排餐的日期，拉出配置抽屉 |
| 3 | **Decision** | **已有套餐可用？** <br> - Yes: 直接从库中选中 <br> - No: **quick_create_meal** (临时新建并异步入库) |
| 4 | **configure_limits** | 设定退餐截止时间及库存配额 |
| 5 | **save_draft** | 保存为草稿状态 |
| 6 | **publish_schedule** | 点击发布按钮，确定上架生效范围 |
| 7 | **trigger_notification** | 后端推送 `schedule_published` 微信提醒家长 |

---

## 2. 家长首页极速下单工作流 (`parent_quick_order_flow`)

**触发**: 家长从微信消息或底导进入首页

| 步骤 | 动作 | 描述 |
| :--- | :--- | :--- |
| 1 | **view_today_card** | 查看“今日卡片” |
| 2 | **switch_meal** | 如果有多个套餐，左右滑动选择 |
| 3 | **open_compare** | (可选) 点击[比对]查看 2-3 套餐的核心差异列表 |
| 4 | **click_fast_order** | 点击 [极速一键点单] |
| 5 | **Decision** | **含特殊餐？** <br> - Yes: **Tooltip提醒** (家长顺手勾选确认) <br> - No: 直接继续 |
| 6 | **confirm_payment** | 完成支付/代扣扣费 |
| 7 | **Split Order** | 后端生成订单并扣减该排单库存 |

---

## 3. 家长高级批量打卡工作流 (`parent_batch_order_flow`)

**触发**: 家长点击周视图/网格底部的 **[批量选餐]** 大按钮

| 步骤 | 动作 | 描述 |
| :--- | :--- | :--- |
| 1 | **enable_batch_mode** | 网格进入高亮选择态，标记已选天数顺序与累计金额 |
| 2 | **select_dates** | 依次点选多个日期 |
| 3 | **click_batch_submit** | 点击 [去结算]，唤起合并弹窗 |
| 4 | **bulk_replace** | (提效) **一键全换**：将所选天数全部统一为套餐 A 或 B |
| 5 | **review_and_tweak** | 微调：删除单日或切换单日套餐 |
| 6 | **confirm_payment** | 一键支付全部选择 |
| 7 | **System Split** | 系统自动分解为多笔标准独立订单，保障后续单日退改逻辑 |
