// MMCE 的服务器编译快照不能保存 Thaumaturge 动态要素 Holder。
// 客户端收到本轮原生坩埚配方后，先恢复本机输出原型，再让 EMI 建立显示与产物索引。
const EI_MMCE_CRYSTAL_PRIORITY = Java.loadClass('net.neoforged.bus.api.EventPriority')
const EI_MMCE_CRYSTAL_RECIPES_UPDATED = Java.loadClass('net.neoforged.neoforge.client.event.RecipesUpdatedEvent')
const EI_MMCE_CRYSTAL_CRUCIBLE = Java.loadClass('com.leclowndu93150.thaumaturge.content.recipe.crucible.CrucibleRecipe')
const EI_MMCE_CRYSTAL_ITEM = Java.loadClass('com.leclowndu93150.thaumaturge.content.taint.item.ItemEssentiaCrystal')
const EI_MMCE_CRYSTAL_COMPONENTS = Java.loadClass('com.leclowndu93150.thaumaturge.registry.TTDataComponents')
const EI_MMCE_CRYSTAL_MACHINE_RECIPE = Java.loadClass('com.lw.modularmachine.machine.recipe.MachineRecipe')
const EI_MMCE_CRYSTAL_ITEM_AMOUNT = Java.loadClass('com.lw.modularmachine.api.recipe.ItemAmount')
const EI_MMCE_CRYSTAL_ITEM_DATA = Java.loadClass('com.lw.modularmachine.machine.recipe.resource.ItemRecipeData')
const EI_MMCE_CRYSTAL_RESOURCES = Java.loadClass('com.lw.modularmachine.api.recipe.resource.RecipeResources')
const EI_MMCE_CRYSTAL_RESOURCE_ENTRY = Java.loadClass('com.lw.modularmachine.api.recipe.resource.RecipeResources$Entry')
const EI_MMCE_CRYSTAL_ITEM_RESOURCE = Java.loadClass('com.lw.modularmachine.machine.recipe.resource.RecipeResourceDefinitions').ITEM
const EI_MMCE_CRYSTAL_DECLARATION = Java.loadClass('com.lw.modularmachine.api.recipe.MachineRecipeDeclaration')
const EI_MMCE_CRYSTAL_COMPILER = Java.loadClass('com.lw.modularmachine.machine.recipe.MachineRecipeCompiler')
const EI_MMCE_CRYSTAL_HOLDER = Java.loadClass('net.minecraft.world.item.crafting.RecipeHolder')
const EI_MMCE_CRYSTAL_LIST = Java.loadClass('java.util.ArrayList')
const EI_MMCE_CRYSTAL_OPTIONAL = Java.loadClass('java.util.Optional')
const EI_MMCE_CRYSTAL_OBJECTS = Java.loadClass('java.util.Objects')
const EI_MMCE_CRYSTAL_MACHINE = 'mmcece:occultcrucible'
const EI_MMCE_CRYSTAL_PREFIX = 'kubejs:ring_crucible/'
const EI_MMCE_CRYSTAL_LOG = '[玄仪秘炼釜/客户端晶体]'

function eiMmceCrystalSourceId(bridgeId, sources) {
  if (sources[bridgeId]) return bridgeId
  let catalystIndex = bridgeId.lastIndexOf('/catalyst/')
  return catalystIndex < 0 ? bridgeId : bridgeId.substring(0, catalystIndex)
}

function eiMmceCrystalOutput(oldOutput, aspect, component) {
  // 两个 getter 均返回副本；只写要素，不替换 OEI 统一后的物品、数量或其他组件。
  let prototype = oldOutput.ingredientStack()
  let preview = oldOutput.previewStack()
  if (prototype.isEmpty()) throw new Error('晶体桥接的唯一物品输出为空')
  let prototypeMatches = EI_MMCE_CRYSTAL_OBJECTS.equals(prototype.get(component), aspect)
  let previewMatches = preview.isEmpty() || EI_MMCE_CRYSTAL_OBJECTS.equals(preview.get(component), aspect)
  if (prototypeMatches && previewMatches) return oldOutput

  prototype.set(component, aspect)
  if (!preview.isEmpty()) preview.set(component, aspect)
  // 公有构造器只复制 ItemStack；不调用 capture、CODEC 或带旧 registry 的快照。
  return new EI_MMCE_CRYSTAL_ITEM_AMOUNT(
    prototype, oldOutput.amount(), oldOutput.chance(), oldOutput.selector(), oldOutput.match(),
    preview, oldOutput.parallelUnaffected(), oldOutput.minAmount(), oldOutput.maxAmount(), oldOutput.ignoreOutputCheck()
  )
}

function eiMmceCrystalRecipe(recipe, aspect, component) {
  let itemData = recipe.resourceData().get(EI_MMCE_CRYSTAL_ITEM_RESOURCE)
  // 当前桥接一条原生坩埚配方恰有一个物品输出；不把要素误加到未来可能增加的副产物。
  if (itemData.outputs().size() !== 1) throw new Error('晶体桥接应有且仅有一个物品输出，实际为 ' + itemData.outputs().size())
  let oldOutput = itemData.outputs().get(0)
  let output = eiMmceCrystalOutput(oldOutput, aspect, component)
  if (output === oldOutput) return recipe

  let outputs = new EI_MMCE_CRYSTAL_LIST()
  outputs.add(output)
  let replacementItems = new EI_MMCE_CRYSTAL_ITEM_DATA(itemData.inputs(), outputs, itemData.payments())
  let entries = new EI_MMCE_CRYSTAL_LIST()
  let resourceEntries = recipe.resourceData().entries().iterator()
  while (resourceEntries.hasNext()) {
    let entry = resourceEntries.next()
    entries.add(EI_MMCE_CRYSTAL_OBJECTS.equals(entry.type(), EI_MMCE_CRYSTAL_ITEM_RESOURCE)
      ? new EI_MMCE_CRYSTAL_RESOURCE_ENTRY(entry.type(), replacementItems)
      : entry)
  }

  // 原配方已是有效编译结果；保留全部元数据和资源，不重复应用 modifier 或旧版流体换算。
  let declaration = new EI_MMCE_CRYSTAL_DECLARATION(
    recipe.machineId(), recipe.priority(), recipe.duration(), new EI_MMCE_CRYSTAL_RESOURCES(entries),
    EI_MMCE_CRYSTAL_OPTIONAL.of(recipe.failureAction()), EI_MMCE_CRYSTAL_OPTIONAL.of(recipe.parallelized()),
    recipe.randomSeed(), recipe.interfaceInputs(), recipe.selectors(), recipe.executionOptions(),
    recipe.scriptOptions(), recipe.ingredientArrays(), recipe.triggeredResources(), new EI_MMCE_CRYSTAL_LIST(), false
  )
  return EI_MMCE_CRYSTAL_COMPILER.compile(declaration)
}

function eiMmceCrystalRestoreOutputs(manager, component) {
  let sources = Object.create(null)
  let holders = manager.getRecipes()
  let sourceRecipes = holders.iterator()
  while (sourceRecipes.hasNext()) {
    let holder = sourceRecipes.next()
    let recipe = holder.value()
    if (recipe instanceof EI_MMCE_CRYSTAL_CRUCIBLE) {
      sources[EI_MMCE_CRYSTAL_PREFIX + String(holder.id()).replace(':', '/')] = recipe
    }
  }

  let replacements = new EI_MMCE_CRYSTAL_LIST()
  let recipes = holders.iterator()
  let targets = 0
  let crystals = 0
  let changed = 0
  let unchanged = 0
  let nonCrystal = 0
  let missingSources = []
  let errors = []
  while (recipes.hasNext()) {
    let holder = recipes.next()
    let recipe = holder.value()
    let id = String(holder.id())
    let replacement = holder
    if (id.startsWith(EI_MMCE_CRYSTAL_PREFIX) && recipe instanceof EI_MMCE_CRYSTAL_MACHINE_RECIPE
        && String(recipe.machineId()) === EI_MMCE_CRYSTAL_MACHINE) {
      targets++
      let source = sources[eiMmceCrystalSourceId(id, sources)]
      if (!source) {
        missingSources.push(id)
      } else {
        try {
          let sourceResult = source.rawResult()
          if (sourceResult.getItem() instanceof EI_MMCE_CRYSTAL_ITEM) {
            crystals++
            let aspect = sourceResult.get(component)
            if (aspect === null) throw new Error('本轮原生坩埚的晶体结果缺少 crystal_aspect')
            let patched = eiMmceCrystalRecipe(recipe, aspect, component)
            if (patched === recipe) {
              unchanged++
            } else {
              replacement = new EI_MMCE_CRYSTAL_HOLDER(holder.id(), patched)
              changed++
            }
          } else {
            nonCrystal++
          }
        } catch (err) {
          errors.push(id + ': ' + err)
        }
      }
    }
    replacements.add(replacement)
  }

  if (missingSources.length > 0) {
    console.warn(EI_MMCE_CRYSTAL_LOG + ' 缺少同轮原生坩埚源配方，保留原条目 ' + missingSources.length + ' 条：' + missingSources.join(', '))
  }
  if (errors.length > 0) {
    console.error(EI_MMCE_CRYSTAL_LOG + ' 本轮恢复失败；尚未替换 RecipeManager，全部保留原配方。错误 ' + errors.length + ' 条：' + errors.join(' | '))
    return
  }
  // 全部目标构造成功后才一次替换；不修改原 recipe，也不发起递归配方事件。
  if (changed > 0) manager.replaceRecipes(replacements)
  console.info(EI_MMCE_CRYSTAL_LOG + ' 桥接=' + targets + '，晶体=' + crystals + '，恢复=' + changed
    + '，已完整=' + unchanged + '，非晶体=' + nonCrystal + '，缺源=' + missingSources.length)
}

// EMI 的 RecipesUpdatedEvent 监听器为 NORMAL；HIGH 先修复其实际读取的客户端 RecipeManager。
NativeEvents.onEvent(EI_MMCE_CRYSTAL_PRIORITY.HIGH, EI_MMCE_CRYSTAL_RECIPES_UPDATED, event => {
  try {
    // 冷启动加载客户端脚本时注册尚未完成；只在配方同步后解析 DeferredHolder。
    let component = EI_MMCE_CRYSTAL_COMPONENTS.CRYSTAL_ASPECT.get()
    eiMmceCrystalRestoreOutputs(event.getRecipeManager(), component)
  } catch (err) {
    console.error(EI_MMCE_CRYSTAL_LOG + ' 客户端输出恢复未完成：' + err)
  }
})
