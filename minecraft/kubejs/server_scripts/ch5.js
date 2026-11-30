// chapter5：第5章完成后，开放第6章内容。
// 保留原规则 ID、所需阶段和目标；不授予阶段，不修改配方内容。
// 每条规则只检查自己的 ID；配方重载重建，服务器加载事件兜底。
;(function () {
  var registerEIChapter5Restrictions = event => {
    try {
      var manager = Java.loadClass('com.alessandro.astages.engine.ARestrictionManager')

      // ===== 第五章未完成时锁住：第六章强化附属 =====
      if (manager.RECIPE_INSTANCE.getRestriction('ch5_entry_extrahnn') == null) {
        AStages.addRestrictionForModRecipe('ch5_entry_extrahnn', 'chapter5', 'extrahnn') // ExtraHNN
      }
      if (manager.RECIPE_INSTANCE.getRestriction('ch5_entry_mekanism_extras') == null) {
        AStages.addRestrictionForModRecipe('ch5_entry_mekanism_extras', 'chapter5', 'mekanism_extras') // MekanismExtras
      }
      if (manager.RECIPE_INSTANCE.getRestriction('ch5_entry_ae2_overclocked') == null) {
        AStages.addRestrictionForModRecipe('ch5_entry_ae2_overclocked', 'chapter5', 'ae2_overclocked') // AE2 Overclocked
      }

      console.info('[stages/registerEIChapter5Restrictions] 限制注册检查完成')
    } catch (err) {
      console.error('[stages/registerEIChapter5Restrictions] 注册失败: ' + err)
    }
  }

  ServerEvents.recipes(registerEIChapter5Restrictions)
  ServerEvents.loaded(registerEIChapter5Restrictions)
})()
