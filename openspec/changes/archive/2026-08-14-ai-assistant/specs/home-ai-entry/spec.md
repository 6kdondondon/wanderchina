# home-ai-entry

## MODIFIED Requirements

### Requirement: 唤起与关闭浮层

系统 SHALL 支持点击唤起聊天浮层，并支持三种关闭方式。

#### Scenario: 唤起浮层

- **WHEN** 用户点击悬浮按钮
- **THEN** 展开浮层：标题「AI 助手」+ 聊天面板（消息列表、输入框与发送按钮），平滑过渡
- **AND** 焦点移入浮层内首个可交互元素

#### Scenario: 关闭浮层

- **WHEN** 用户点击关闭按钮 / 点击浮层外遮罩 / 按 Esc
- **THEN** 浮层关闭，焦点回到悬浮按钮，页面其余内容可正常交互

## ADDED Requirements

### Requirement: AI 聊天独立页

系统 SHALL 提供 `/ai` 全尺寸聊天页面，与浮层共用聊天组件。

#### Scenario: 访问聊天页

- **WHEN** 用户访问 `/ai` 页面
- **THEN** 渲染全尺寸聊天界面（消息列表 + 输入框 + 发送按钮），不再是「即将上线」占位
- **AND** 页面标题与悬浮浮层标题一致，支持 en/zh 双语

#### Scenario: 空对话引导

- **WHEN** 用户首次进入聊天（无历史消息）
- **THEN** 展示引导提示与示例提问（如询问城市推荐），点击示例提问直接发送
