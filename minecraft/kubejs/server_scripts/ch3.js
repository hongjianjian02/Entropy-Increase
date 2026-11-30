// chapter3：第3章完成后，开放第4章内容。
// 保留原规则 ID、所需阶段和目标；不授予阶段，不修改配方内容。
// 每条规则只检查自己的 ID；配方重载重建，服务器加载事件兜底。
;(function () {
  var registerEIChapter3Restrictions = event => {
    try {
      var manager = Java.loadClass('com.alessandro.astages.engine.ARestrictionManager')

      // ===== 第三章未完成时锁住：第四章内容 =====
      if (manager.RECIPE_INSTANCE.getRestriction('ch2_entry_justdirethings') == null) {
        AStages.addRestrictionForModRecipe('ch2_entry_justdirethings', 'chapter3', 'justdirethings') // Just Dire Things；时间系列另需 time_series
      }
      if (manager.RECIPE_INSTANCE.getRestriction('ch3_nc') == null) {
        AStages.addRestrictionForModRecipe('ch3_nc', 'chapter3', 'nuclearcraftneohaul') // 核电工艺 NC
      }

      if (manager.RECIPE_INSTANCE.getRestriction('ch3_draconic') == null) {
        AStages.addRestrictionForModRecipe('ch3_draconic', 'chapter3', 'draconicevolution') // 龙之研究
      }
      if (manager.RECIPE_INSTANCE.getRestriction('ch3_draconic_add') == null) {
        AStages.addRestrictionForModRecipe('ch3_draconic_add', 'chapter3', 'draconicadditions') // 龙研附属
      }

      if (manager.RECIPE_INSTANCE.getRestriction('ch3_starlight') == null) {
        AStages.addRestrictionForModRecipe('ch3_starlight', 'chapter3', 'eternal_starlight') // 永恒星光
      }
      if (manager.DIMENSION_INSTANCE.getRestriction('ch3_dim_starlight') == null) {
        AStages.addRestrictionForDimension('ch3_dim_starlight', 'chapter3', 'eternal_starlight:starlight') // 永恒星光维度
      }

      console.info('[stages/registerEIChapter3Restrictions] 限制注册检查完成')
    } catch (err) {
      console.error('[stages/registerEIChapter3Restrictions] 注册失败: ' + err)
    }
  }

  ServerEvents.recipes(registerEIChapter3Restrictions)
  ServerEvents.loaded(registerEIChapter3Restrictions)
})()
