---
name: visual-brief-review
description: Review an AI image generation or editing brief for reference-image roles, preservation constraints, intended changes, and acceptance checks. Use before drafting or revising a visual prompt.
license: See LICENSE.txt
compatibility: Requires a client supporting Agent Skills. No scripts or packages required.
metadata:
  version: "1.0.0"
---

# 视觉简报检查

把图像任务拆成可交给生成模型的视觉简报。始终以用户提供的素材和创作要求为依据。

## 检查流程

- 确认任务属于文生图、单图编辑或多图融合，记录主要用途和输出比例。
- 为每张参考图分配一个主角色，例如产品、人物、场景、构图或材质。按输入顺序编号。
- 分别写清必须保留和需要改动的内容。商品形状、可见文字和已有品牌元素应按原始素材核对。
- 说明镜头、光线、画面层级和裁切空间。把后期排版要求与图像生成要求分开。
- 针对当前模型能力审查要求。用户未给出且影响交付的参数应写为待确认。

## 输出结构

- 任务和输出用途
- 参考图顺序及作用
- 保留项和修改项
- 可直接使用的提示词
- 生成后的人工验收项

如果需要迭代，先记录上一张输出的具体偏差，再生成针对该偏差的修改指令。
