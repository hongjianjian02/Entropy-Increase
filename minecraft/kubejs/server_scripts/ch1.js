// chapter1：第1章完成后，开放第2章内容。
// 保留原规则 ID、所需阶段和目标；不授予阶段，不修改配方内容。
// 每条规则只检查自己的 ID；配方重载重建，服务器加载事件兜底。
;(function () {
  var registerEIChapter1Restrictions = event => {
    try {
      var manager = Java.loadClass('com.alessandro.astages.engine.ARestrictionManager')

      // 猪咪建材标签与指定基础台阶的产出配方，由下方函数在最终目录加载后关联 chapter1。

      // ===== 第一章未完成时锁住：第二章内容 =====
      if (manager.RECIPE_INSTANCE.getRestriction('ch1_entry_mmcece') == null) {
        AStages.addRestrictionForModRecipe('ch1_entry_mmcece', 'chapter1', 'mmcece') // MMCE
      }
      if (manager.RECIPE_INSTANCE.getRestriction('ch1_thaumaturge') == null) {
        AStages.addRestrictionForModRecipe('ch1_thaumaturge', 'chapter1', 'thaumaturge') // 神秘时代
      }
      if (manager.RECIPE_INSTANCE.getRestriction('ch1_ie') == null) {
        AStages.addRestrictionForModRecipe('ch1_ie', 'chapter1', 'immersiveengineering') // 沉浸工程 IE
      }
      if (manager.RECIPE_INSTANCE.getRestriction('ch1_ip') == null) {
        AStages.addRestrictionForModRecipe('ch1_ip', 'chapter1', 'immersivepetroleum') // IE 石油
      }
      if (manager.RECIPE_INSTANCE.getRestriction('ch1_pneumatic') == null) {
        AStages.addRestrictionForModRecipe('ch1_pneumatic', 'chapter1', 'pneumaticcraft') // 气动工艺
      }
      if (manager.RECIPE_INSTANCE.getRestriction('ch1_rftools_base') == null) {
        AStages.addRestrictionForModRecipe('ch1_rftools_base', 'chapter1', 'rftoolsbase') // RFTools 基础
      }
      if (manager.RECIPE_INSTANCE.getRestriction('ch1_rftools_storage') == null) {
        AStages.addRestrictionForModRecipe('ch1_rftools_storage', 'chapter1', 'rftoolsstorage') // RFTools 存储
      }
      if (manager.RECIPE_INSTANCE.getRestriction('ch1_rftools_power') == null) {
        AStages.addRestrictionForModRecipe('ch1_rftools_power', 'chapter1', 'rftoolspower') // RFTools 能源
      }
      if (manager.RECIPE_INSTANCE.getRestriction('ch1_neovitae') == null) {
        AStages.addRestrictionForModRecipe('ch1_neovitae', 'chapter1', 'neovitae') // 血魔法 Neo Vitae
      }
      if (manager.DIMENSION_INSTANCE.getRestriction('ch1_dim_aether') == null) {
        AStages.addRestrictionForDimension('ch1_dim_aether', 'chapter1', 'aether:the_aether') // 天境维度
      }
      if (manager.DIMENSION_INSTANCE.getRestriction('ch1_dim_nether') == null) {
        AStages.addRestrictionForDimension('ch1_dim_nether', 'chapter1', 'minecraft:the_nether') // 下界维度
      }

      // 第二章补充：工坊、魔法附属与建筑便利
      if (manager.RECIPE_INSTANCE.getRestriction('ch1_entry_actuallyadditions') == null) {
        AStages.addRestrictionForModRecipe('ch1_entry_actuallyadditions', 'chapter1', 'actuallyadditions') // 实用拓展
      }
      if (manager.RECIPE_INSTANCE.getRestriction('ch1_entry_extrabotany') == null) {
        AStages.addRestrictionForModRecipe('ch1_entry_extrabotany', 'chapter1', 'extrabotany') // 额外植物学
      }
      if (manager.RECIPE_INSTANCE.getRestriction('ch1_entry_excessive_utilities') == null) {
        AStages.addRestrictionForModRecipe('ch1_entry_excessive_utilities', 'chapter1', 'excessive_utilities') // Excessive Utilities
      }
      if (manager.RECIPE_INSTANCE.getRestriction('ch1_entry_thaumaturge_tinkerer') == null) {
        AStages.addRestrictionForModRecipe('ch1_entry_thaumaturge_tinkerer', 'chapter1', 'thaumaturge_tinkerer') // 神秘工匠
      }

      console.info('[stages/registerEIChapter1Restrictions] 限制注册检查完成')
    } catch (err) {
      console.error('[stages/registerEIChapter1Restrictions] 注册失败: ' + err)
    }
  }

  // 建材标签与指定基础台阶只决定“产出配方”所需阶段，不增加物品持有或使用限制。
  // 最终配方目录和已绑定标签由同一轮计算，chapter1 与 chapter2 使用同一候选集合。
  var PigmeeManager = Java.loadClass('com.alessandro.astages.engine.ARestrictionManager')
  var PigmeeResourceLocation = Java.loadClass('net.minecraft.resources.ResourceLocation')
  var PigmeeRegistries = Java.loadClass('net.minecraft.core.registries.Registries')
  var PigmeeTagKey = Java.loadClass('net.minecraft.tags.TagKey')
  var PigmeeRecipeType = Java.loadClass('net.minecraft.world.item.crafting.RecipeType')
  var PigmeeServerHooks = Java.loadClass('net.neoforged.neoforge.server.ServerLifecycleHooks')
  var PigmeeMap = Java.loadClass('java.util.LinkedHashMap')
  var PigmeeList = Java.loadClass('java.util.ArrayList')
  var PigmeeIdentityMap = Java.loadClass('java.util.IdentityHashMap')
  var PIGMEE_RECEIPT = 'ei:chapter1/pigmee_building_materials/v1'
  var PIGMEE_TAG = 'ae2lt:pigmee_building_materials'
  // 只追加用户指定的基础台阶，不改标签成员或配方输入，不放行整个台阶标签。
  var PIGMEE_EXTRA_OUTPUT = PigmeeResourceLocation.parse('ae2lt:pigmee_building_slab')

  function samePigmeeObject(a, b) {
    if (a == null || b == null) return a == null && b == null
    var identities = new PigmeeIdentityMap()
    identities.put(a, true)
    return identities.containsKey(b)
  }

  function pigmeeRuleId(recipeId) {
    // 三个旧规则 ID 不变；其他 ID 使用可逆编码，不能把 /、_ 或命名空间混为一谈。
    if (recipeId === 'ae2lt:pigmee_building_block') return 'ch1_pigmee_building_block'
    if (recipeId === 'ae2lt:pigmee_building_block_from_slabs') return 'ch1_pigmee_building_block_from_slabs'
    if (recipeId === 'ae2lt:pigmee_building_block_from_panels') return 'ch1_pigmee_building_block_from_panels'
    return 'ch1_pigmee_tag_' + recipeId.replace(/[^a-z0-9]/g, function (character) {
      return '_' + character.charCodeAt(0).toString(16)
    })
  }

  function updateEIPigmeeTagRecipes(server, reason) {
    if (server == null) return
    var recipeManager = PigmeeManager.RECIPE_INSTANCE
    var modRule = recipeManager.getRestriction('ch2_ae2_lt')
    // ch2.js 保持本规则的创建归属；本函数不会代为注册或接管整个 Mod。
    if (modRule == null) {
      console.warn('[stages/pigmee-tag] 等待 ch2_ae2_lt 注册；本次未修改任何限制: ' + reason)
      return
    }
    var previous = server.getData().get(PIGMEE_RECEIPT)
    var oldOwned = new PigmeeMap()
    var oldShare = new PigmeeList()
    var currentIgnored = null
    var removed = new PigmeeMap()
    var created = new PigmeeMap()
    var touching = false
    try {
      if (String(modRule.getStage()) !== 'chapter2' || String(modRule.getModId()) !== 'ae2lt') {
        throw new Error('ch2_ae2_lt 不是预期 chapter2 / ae2lt 配方规则，拒绝修改')
      }
      if (previous != null && samePigmeeObject(previous.get('server'), server)) {
        oldOwned = previous.get('owned')
        if (samePigmeeObject(previous.get('mod'), modRule)) oldShare = previous.get('ignored')
      }
      var tag = PigmeeTagKey.create(PigmeeRegistries.ITEM, PigmeeResourceLocation.parse(PIGMEE_TAG))
      var itemRegistry = server.registryAccess().registryOrThrow(PigmeeRegistries.ITEM)
      if (!itemRegistry.getTag(tag).isPresent()) {
        throw new Error('标签尚未加载或不存在: #' + PIGMEE_TAG)
      }
      var candidates = []
      var skipped = 0
      var recipes = server.getRecipeManager().getRecipes().iterator()
      while (recipes.hasNext()) {
        var holder = recipes.next()
        var recipe = holder.value()
        var type = recipe.getType()
        if (!samePigmeeObject(type, PigmeeRecipeType.CRAFTING)
            && !samePigmeeObject(type, PigmeeRecipeType.STONECUTTING)) continue
        var output
        try {
          output = recipe.getResultItem(server.registryAccess())
        } catch (outputFailure) {
          skipped++
          continue
        }
        if (output == null || output.isEmpty()) continue
        var taggedOutput = output['is(net.minecraft.tags.TagKey)'](tag)
        var extraOutput = PIGMEE_EXTRA_OUTPUT.equals(itemRegistry.getKey(output.getItem()))
        if (!taggedOutput && !extraOutput) continue
        var recipeId = String(holder.id())
        candidates.push({ id: pigmeeRuleId(recipeId), recipe: recipeId, type: type })
      }
      candidates.sort(function (a, b) { return a.recipe < b.recipe ? -1 : a.recipe > b.recipe ? 1 : 0 })

      // 先完整核对冲突和旧对象身份，再进行任何注册、删除或例外更新。
      var wanted = new PigmeeMap()
      for (var i = 0; i < candidates.length; i++) {
        var candidate = candidates[i]
        if (wanted.containsKey(candidate.id)) throw new Error('重复的稳定规则 ID: ' + candidate.id)
        wanted.put(candidate.id, candidate)
        var occupying = recipeManager.getRestriction(candidate.id)
        if (occupying != null && !samePigmeeObject(occupying, oldOwned.get(candidate.id))) {
          throw new Error('规则 ID 被非本次自有对象占用，未覆盖: ' + candidate.id)
        }
      }
      var oldEntries = oldOwned.entrySet().iterator()
      while (oldEntries.hasNext()) {
        var oldEntry = oldEntries.next()
        var liveOld = recipeManager.getRestriction(oldEntry.getKey())
        if (liveOld != null && !samePigmeeObject(liveOld, oldEntry.getValue())) {
          throw new Error('上次规则已被其他来源替换，未删除: ' + oldEntry.getKey())
        }
      }
      currentIgnored = new PigmeeList(modRule.getIgnoredRecipeIds())
      var nextIgnored = new PigmeeList(currentIgnored)
      for (var shareIndex = 0; shareIndex < oldShare.size(); shareIndex++) {
        nextIgnored.remove(oldShare.get(shareIndex))
      }
      var nextShare = new PigmeeList()
      for (var targetIndex = 0; targetIndex < candidates.length; targetIndex++) {
        var targetId = PigmeeResourceLocation.parse(candidates[targetIndex].recipe)
        if (String(targetId.getNamespace()) === 'ae2lt' && !nextIgnored.contains(targetId)) {
          nextIgnored.add(targetId)
          nextShare.add(targetId)
        }
      }

      var nextOwned = new PigmeeMap()
      touching = true
      oldEntries = oldOwned.entrySet().iterator()
      while (oldEntries.hasNext()) {
        var entry = oldEntries.next()
        var oldObject = entry.getValue()
        var replacement = wanted.get(entry.getKey())
        var live = recipeManager.getRestriction(entry.getKey())
        if (live == null) continue
        if (replacement != null && samePigmeeObject(oldObject.getType(), replacement.type)
            && oldObject.getRecipes().size() === 1
            && String(oldObject.getRecipes().get(0)) === replacement.recipe) {
          nextOwned.put(entry.getKey(), oldObject)
        } else {
          removed.put(entry.getKey(), oldObject)
          recipeManager.removeRestriction(entry.getKey())
        }
      }
      for (var addIndex = 0; addIndex < candidates.length; addIndex++) {
        var add = candidates[addIndex]
        if (nextOwned.containsKey(add.id)) continue
        var restriction = AStages.addRestrictionForRecipe(add.id, 'chapter1', add.type, add.recipe)
        created.put(add.id, restriction)
        if (!samePigmeeObject(restriction, recipeManager.getRestriction(add.id))) {
          throw new Error('新规则对象核验失败: ' + add.id)
        }
        nextOwned.put(add.id, restriction)
        restriction.markAsDirty()
      }
      // ignoreItems 的真实数据是配方 ID；只管理本次动态候选所占的份额，保留其他例外。
      if (!modRule.getIgnoredRecipeIds().equals(nextIgnored)) {
        modRule.getIgnoredRecipeIds().clear()
        modRule.getIgnoredRecipeIds().addAll(nextIgnored)
        modRule.markAsDirty()
      }
      var receipt = new PigmeeMap()
      receipt.put('schema', 'ei-pigmee-tag-recipes-v1')
      receipt.put('server', server)
      receipt.put('mod', modRule)
      receipt.put('owned', nextOwned)
      receipt.put('ignored', nextShare)
      receipt.put('tag', PIGMEE_TAG)
      receipt.put('extraOutput', String(PIGMEE_EXTRA_OUTPUT))
      receipt.put('status', 'applied')
      server.getData().put(PIGMEE_RECEIPT, receipt)
      server.getData().remove(PIGMEE_RECEIPT + '/error')
      console.info('[stages/pigmee-tag] #' + PIGMEE_TAG + ' + ' + PIGMEE_EXTRA_OUTPUT + ': ' + candidates.length
        + ' 条产出配方需要 chapter1，其他 AE2LT 配方仍需 chapter2；' + reason
        + '；无法读取产物 ' + skipped + ' 条（未自动放行）')
    } catch (failure) {
      var rollbackErrors = []
      if (touching) {
        var createdEntries = created.entrySet().iterator()
        while (createdEntries.hasNext()) {
          var added = createdEntries.next()
          if (samePigmeeObject(added.getValue(), recipeManager.getRestriction(added.getKey()))) {
            try { recipeManager.removeRestriction(added.getKey()) }
            catch (removeFailure) { rollbackErrors.push(String(removeFailure)) }
          }
        }
        var removedEntries = removed.entrySet().iterator()
        while (removedEntries.hasNext()) {
          var restore = removedEntries.next()
          try {
            if (recipeManager.getRestriction(restore.getKey()) != null) {
              throw new Error('回滚时 ID 已被占用: ' + restore.getKey())
            }
            recipeManager.addRestriction(restore.getValue())
            restore.getValue().markAsDirty()
          } catch (restoreFailure) { rollbackErrors.push(String(restoreFailure)) }
        }
        try {
          if (!samePigmeeObject(modRule, recipeManager.getRestriction('ch2_ae2_lt'))) {
            throw new Error('回滚时 ch2_ae2_lt 对象已变化，未覆盖')
          }
          modRule.getIgnoredRecipeIds().clear()
          modRule.getIgnoredRecipeIds().addAll(currentIgnored)
          modRule.markAsDirty()
        } catch (ignoreFailure) { rollbackErrors.push(String(ignoreFailure)) }
      }
      server.getData().put(PIGMEE_RECEIPT + '/error', String(failure))
      console.error('[stages/pigmee-tag] 应用失败，已尝试恢复先前规则与例外: '
        + failure + (rollbackErrors.length ? '；回滚异常: ' + rollbackErrors.join('; ') : ''))
    }
  }

  // NeoForge 21.1.265 在新 resources 安装、所有标签 bind 后触发此服务端事件。
  // KubeJS381 的 ScriptType.unload 会清空旧 NativeEvents consumer，不累积重载回调。
  NativeEvents.onEvent(Java.loadClass('net.neoforged.neoforge.event.TagsUpdatedEvent'), event => {
    if (String(event.getUpdateCause()) !== 'SERVER_DATA_LOAD') return
    updateEIPigmeeTagRecipes(PigmeeServerHooks.getCurrentServer(), 'tags updated')
  })
  ServerEvents.loaded(event => updateEIPigmeeTagRecipes(event.server, 'server loaded'))

  ServerEvents.recipes(registerEIChapter1Restrictions)
  ServerEvents.loaded(registerEIChapter1Restrictions)
})()
