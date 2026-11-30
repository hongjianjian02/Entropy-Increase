// chapter2：第2章完成后，开放第3章内容。
// 保留原规则 ID、所需阶段和目标；不授予阶段，不修改配方内容。
// 每条规则只检查自己的 ID；配方重载重建，服务器加载事件兜底。
;(function () {
  var registerEIChapter2Restrictions = event => {
    try {
      var manager = Java.loadClass('com.alessandro.astages.engine.ARestrictionManager')

      // ===== 第三章内容 =====
      // AE2 本体 + 附属
      if (manager.RECIPE_INSTANCE.getRestriction('ch2_ae2') == null) {
        AStages.addRestrictionForModRecipe('ch2_ae2', 'chapter2', 'ae2') // AE2
      }
      if (manager.RECIPE_INSTANCE.getRestriction('ch2_ae2_adv') == null) {
        AStages.addRestrictionForModRecipe('ch2_ae2_adv', 'chapter2', 'advanced_ae') // AdvancedAE
      }
      if (manager.RECIPE_INSTANCE.getRestriction('ch2_ae2_ext') == null) {
        AStages.addRestrictionForModRecipe('ch2_ae2_ext', 'chapter2', 'extendedae') // ExtendedAE
      }
      if (manager.RECIPE_INSTANCE.getRestriction('ch2_ae2_ext_plus') == null) {
        AStages.addRestrictionForModRecipe('ch2_ae2_ext_plus', 'chapter2', 'extendedae_plus') // ExtendedAE-Plus
      }
      if (manager.RECIPE_INSTANCE.getRestriction('ch2_ae2_megacells') == null) {
        AStages.addRestrictionForModRecipe('ch2_ae2_megacells', 'chapter2', 'megacells') // MEGA Cells
      }
      if (manager.RECIPE_INSTANCE.getRestriction('ch2_ae2_flux') == null) {
        AStages.addRestrictionForModRecipe('ch2_ae2_flux', 'chapter2', 'appflux') // 应用通量
      }
      if (manager.RECIPE_INSTANCE.getRestriction('ch2_ae2_pneumatic') == null) {
        AStages.addRestrictionForModRecipe('ch2_ae2_pneumatic', 'chapter2', 'appliedpneumatics') // 应用气动
      }
      if (manager.RECIPE_INSTANCE.getRestriction('ch2_ae2_requester') == null) {
        AStages.addRestrictionForModRecipe('ch2_ae2_requester', 'chapter2', 'merequester') // ME Requester
      }
      if (manager.RECIPE_INSTANCE.getRestriction('ch2_ae2_placement') == null) {
        AStages.addRestrictionForModRecipe('ch2_ae2_placement', 'chapter2', 'meplacementtool') // ME 放置工具
      }
      if (manager.RECIPE_INSTANCE.getRestriction('ch2_ae2_wcwt') == null) {
        AStages.addRestrictionForModRecipe('ch2_ae2_wcwt', 'chapter2', 'wcwt') // AE2 WCWT
      }
      if (manager.RECIPE_INSTANCE.getRestriction('ch2_ae2_lt') == null) {
        // 本规则默认锁定 AE2LT；ch1.js 按标签产物统一核对并维护本次配方例外。
        // 不是物品放行；其余配方继续需要 chapter2，不改已有玩家阶段。
        AStages.addRestrictionForModRecipe('ch2_ae2_lt', 'chapter2', 'ae2lt')
      }
      if (manager.RECIPE_INSTANCE.getRestriction('ch2_ae2_appliedas') == null) {
        AStages.addRestrictionForModRecipe('ch2_ae2_appliedas', 'chapter2', 'appliedas') // 应用星辉
      }
      if (manager.RECIPE_INSTANCE.getRestriction('ch2_ae2_appliedthaumaturge') == null) {
        AStages.addRestrictionForModRecipe('ch2_ae2_appliedthaumaturge', 'chapter2', 'appliedthaumaturge') // Applied Thaumaturge
      }

      if (manager.RECIPE_INSTANCE.getRestriction('ch2_if') == null) {
        AStages.addRestrictionForModRecipe('ch2_if', 'chapter2', 'industrialforegoing') // 工业先锋
      }
      // EIO 本体 + 附属
      if (manager.RECIPE_INSTANCE.getRestriction('ch2_eio') == null) {
        AStages.addRestrictionForModRecipe('ch2_eio', 'chapter2', 'enderio') // 末影接口 EIO
      }
      if (manager.RECIPE_INSTANCE.getRestriction('ch2_eio_evolution') == null) {
        AStages.addRestrictionForModRecipe('ch2_eio_evolution', 'chapter2', 'enderio_evolution') // EIO 进化
      }
      // MEK 本体 + 附属
      if (manager.RECIPE_INSTANCE.getRestriction('ch2_mek') == null) {
        AStages.addRestrictionForModRecipe('ch2_mek', 'chapter2', 'mekanism') // 通用机械 MEK
      }
      if (manager.RECIPE_INSTANCE.getRestriction('ch2_mek_generators') == null) {
        AStages.addRestrictionForModRecipe('ch2_mek_generators', 'chapter2', 'mekanismgenerators') // MEK 发电机
      }
      if (manager.RECIPE_INSTANCE.getRestriction('ch2_mek_tools') == null) {
        AStages.addRestrictionForModRecipe('ch2_mek_tools', 'chapter2', 'mekanismtools') // MEK 工具
      }

      if (manager.DIMENSION_INSTANCE.getRestriction('ch2_dim_end') == null) {
        AStages.addRestrictionForDimension('ch2_dim_end', 'chapter2', 'minecraft:the_end') // 末地维度
      }

      // 第三章补充：星辉、材料工艺、资源与跨模组物流
      if (manager.RECIPE_INSTANCE.getRestriction('ch2_entry_astralsorcery') == null) {
        AStages.addRestrictionForModRecipe('ch2_entry_astralsorcery', 'chapter2', 'astralsorcery') // 星辉魔法
      }
      if (manager.RECIPE_INSTANCE.getRestriction('ch2_entry_sfm') == null) {
        AStages.addRestrictionForModRecipe('ch2_entry_sfm', 'chapter2', 'sfm') // SFM
      }
      if (manager.RECIPE_INSTANCE.getRestriction('ch2_entry_pipez') == null) {
        AStages.addRestrictionForModRecipe('ch2_entry_pipez', 'chapter2', 'pipez') // Pipez
      }
      if (manager.RECIPE_INSTANCE.getRestriction('ch2_entry_modularrouters') == null) {
        AStages.addRestrictionForModRecipe('ch2_entry_modularrouters', 'chapter2', 'modularrouters') // 模块化路由器
      }
      if (manager.RECIPE_INSTANCE.getRestriction('ch2_entry_fluxnetworks') == null) {
        AStages.addRestrictionForModRecipe('ch2_entry_fluxnetworks', 'chapter2', 'fluxnetworks') // Flux Networks
      }
      if (manager.RECIPE_INSTANCE.getRestriction('ch2_entry_dimstorage') == null) {
        AStages.addRestrictionForModRecipe('ch2_entry_dimstorage', 'chapter2', 'dimstorage') // DimStorage
      }
      if (manager.RECIPE_INSTANCE.getRestriction('ch2_entry_rftoolsbuilder') == null) {
        AStages.addRestrictionForModRecipe('ch2_entry_rftoolsbuilder', 'chapter2', 'rftoolsbuilder') // RFTools Builder
      }
      if (manager.RECIPE_INSTANCE.getRestriction('ch2_entry_rftoolsutility') == null) {
        AStages.addRestrictionForModRecipe('ch2_entry_rftoolsutility', 'chapter2', 'rftoolsutility') // RFTools Utility
      }
      if (manager.RECIPE_INSTANCE.getRestriction('ch2_entry_neoecoae') == null) {
        AStages.addRestrictionForModRecipe('ch2_entry_neoecoae', 'chapter2', 'neoecoae') // Neo ECO AE
      }
      if (manager.RECIPE_INSTANCE.getRestriction('ch2_entry_appmek') == null) {
        AStages.addRestrictionForModRecipe('ch2_entry_appmek', 'chapter2', 'appmek') // Applied Mekanistics
      }
      if (manager.RECIPE_INSTANCE.getRestriction('ch2_entry_ae2ltpp') == null) {
        AStages.addRestrictionForModRecipe('ch2_entry_ae2ltpp', 'chapter2', 'ae2ltpp') // AE2LT Packaged Pattern Provider
      }
      if (manager.RECIPE_INSTANCE.getRestriction('ch2_entry_ae2wtlib') == null) {
        AStages.addRestrictionForModRecipe('ch2_entry_ae2wtlib', 'chapter2', 'ae2wtlib') // AE2 无线终端
      }
      if (manager.RECIPE_INSTANCE.getRestriction('ch2_entry_rechiseledae') == null) {
        AStages.addRestrictionForModRecipe('ch2_entry_rechiseledae', 'chapter2', 'rechiseledae') // Rechiseled AE
      }
      if (manager.RECIPE_INSTANCE.getRestriction('ch2_entry_mekanism_card') == null) {
        AStages.addRestrictionForModRecipe('ch2_entry_mekanism_card', 'chapter2', 'mekanism_card') // Mekanism Card
      }

      console.info('[stages/registerEIChapter2Restrictions] 限制注册检查完成')
    } catch (err) {
      console.error('[stages/registerEIChapter2Restrictions] 注册失败: ' + err)
    }
  }

  ServerEvents.recipes(registerEIChapter2Restrictions)
  ServerEvents.loaded(registerEIChapter2Restrictions)
})();