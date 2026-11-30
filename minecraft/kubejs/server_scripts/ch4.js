// chapter4：第4章完成后，开放第5章内容。
// 保留原规则 ID、所需阶段和目标；不授予阶段，不修改配方内容。
// 每条规则只检查自己的 ID；配方重载重建，服务器加载事件兜底。
;(function () {
  var registerEIChapter4Restrictions = event => {
    try {
      var manager = Java.loadClass('com.alessandro.astages.engine.ARestrictionManager')

      // ===== 第四章未完成时锁住：第五章内容 =====
      // 神秘本体第二章开放；这里只锁外域，MMCE 通用配方与扩展合成在第五章开放。
      if (manager.DIMENSION_INSTANCE.getRestriction('ch4_dim_outer') == null) {
        AStages.addRestrictionForDimension('ch4_dim_outer', 'chapter4', 'thaumaturge:outer_lands') // 神秘外域维度
      }
      if (manager.RECIPE_INSTANCE.getRestriction('ch4_entry_mmcece') == null) {
        AStages.addRestrictionForModRecipe('ch4_entry_mmcece', 'chapter4', 'mmcece') // MMCE
      }
      if (manager.RECIPE_INSTANCE.getRestriction('ch4_entry_extendedcrafting') == null) {
        AStages.addRestrictionForModRecipe('ch4_entry_extendedcrafting', 'chapter4', 'extendedcrafting') // 扩展合成
      }

      console.info('[stages/registerEIChapter4Restrictions] 限制注册检查完成')
    } catch (err) {
      console.error('[stages/registerEIChapter4Restrictions] 注册失败: ' + err)
    }
  }

  ServerEvents.recipes(registerEIChapter4Restrictions)
  ServerEvents.loaded(registerEIChapter4Restrictions)
})()
