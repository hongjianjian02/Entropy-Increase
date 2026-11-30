// chapter6：第6章完成后，开放第7章内容。
// 保留原规则 ID、所需阶段和目标；不授予阶段，不修改配方内容。
// 每条规则只检查自己的 ID；配方重载重建，服务器加载事件兜底。
;(function () {
  var registerEIChapter6Restrictions = event => {
    try {
      var manager = Java.loadClass('com.alessandro.astages.engine.ARestrictionManager')

      // ===== 第六章未完成时锁住：第七章等价与终局合成 =====
      if (manager.RECIPE_INSTANCE.getRestriction('ch2_ae2_appliede') == null) {
        AStages.addRestrictionForModRecipe('ch2_ae2_appliede', 'chapter6', 'appliede') // AppliedE 随 ProjectE 开放
      }
      if (manager.RECIPE_INSTANCE.getRestriction('ch6_entry_applied_extended_crafting') == null) {
        AStages.addRestrictionForModRecipe('ch6_entry_applied_extended_crafting', 'chapter6', 'applied_extended_crafting') // Applied Extended Crafting
      }
      if (manager.RECIPE_INSTANCE.getRestriction('ch6_entry_projecte') == null) {
        AStages.addRestrictionForModRecipe('ch6_entry_projecte', 'chapter6', 'projecte') // ProjectE
      }
      if (manager.RECIPE_INSTANCE.getRestriction('ch6_entry_avaritia') == null) {
        AStages.addRestrictionForModRecipe('ch6_entry_avaritia', 'chapter6', 'avaritia') // Re-Avaritia
      }

      console.info('[stages/registerEIChapter6Restrictions] 限制注册检查完成')
    } catch (err) {
      console.error('[stages/registerEIChapter6Restrictions] 注册失败: ' + err)
    }
  }

  ServerEvents.recipes(registerEIChapter6Restrictions)
  ServerEvents.loaded(registerEIChapter6Restrictions)
})()
