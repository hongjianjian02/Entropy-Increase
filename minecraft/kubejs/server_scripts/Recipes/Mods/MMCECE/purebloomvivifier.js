// priority: -1000
// Botania 456-SNAPSHOT / MMCE 26.11.28-beta：最终白雏菊配方的物品加工桥接。

const EI_PUREBLOOM_SERIALIZER = Java.loadClass('vazkii.botania.common.crafting.PureDaisyRecipe$Serializer')
const EI_PUREBLOOM_CONDITIONAL_OPS = Java.loadClass('net.neoforged.neoforge.common.conditions.ConditionalOps')
const EI_PUREBLOOM_REGISTRIES = Java.loadClass('net.minecraft.core.registries.Registries')
const EI_PUREBLOOM_BUILTIN = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries')
const EI_PUREBLOOM_BLOCK = Java.loadClass('net.minecraft.world.level.block.Block')
const EI_PUREBLOOM_LOCATION = Java.loadClass('net.minecraft.resources.ResourceLocation')
const EI_PUREBLOOM_KEY = Java.loadClass('net.minecraft.resources.ResourceKey')
const EI_PUREBLOOM_SERVER = Java.loadClass('net.neoforged.neoforge.server.ServerLifecycleHooks')
const EI_PUREBLOOM_MACHINE_PORT = Java.loadClass('com.lw.modularmachine.blockentity.MachinePortBlockEntity')
const EI_PUREBLOOM_PORT_KIND = Java.loadClass('com.lw.modularmachine.machine.PortKind')
// KubeJS 会隐藏继承的 Object.equals；使用 Java 静态入口比较，不依赖脚本对象暴露该成员。
const EI_PUREBLOOM_OBJECTS = Java.loadClass('java.util.Objects')

const EI_PUREBLOOM_MACHINE = 'mmcece:purebloomvivifier'
const EI_PUREBLOOM_PREFIX = 'kubejs:purebloom_vivifier/'
const EI_PUREBLOOM_HORN = 'twilightforest:crumble_horn'
const EI_PUREBLOOM_LIVINGROCK_SOURCE = 'botania:pure_daisy/livingrock'
// 仅号角门禁诊断：同一控制器相同结果只记录一次，变化最多每 30 秒记录一次。
const EI_PUREBLOOM_HORN_DIAGNOSTICS = Object.create(null)

function eiPurebloomIsSource(json) {
  return json.has('type') && String(json.get('type').getAsString()) === 'botania:pure_daisy'
}

function eiPurebloomFinalRecipes(event) {
  let all = Object.create(null)
  let addedIds = Object.create(null)
  let originals = event.originalRecipes.values().iterator()
  while (originals.hasNext()) {
    let recipe = originals.next()
    if (!recipe.removed) {
      all[String(recipe.getId())] = recipe
    }
  }
  let added = event.addedRecipes.iterator()
  while (added.hasNext()) {
    let recipe = added.next()
    if (recipe.removed) {
      continue
    }
    let id = String(recipe.getId())
    let previous = addedIds[id]
    if (previous && (eiPurebloomIsSource(previous.json) || eiPurebloomIsSource(recipe.json))) {
      throw new Error('[素华净生仪] 重复的新增白雏菊配方 ID：' + id)
    }
    addedIds[id] = recipe
    all[id] = recipe
  }
  // 快照必须先于 build 完成；不能遍历着 addedRecipes 再向其中添加配方。
  let sources = []
  Object.keys(all).sort().forEach(id => {
    let recipe = all[id]
    recipe.serializeChanges()
    if (eiPurebloomIsSource(recipe.json)) {
      sources.push({ id: id, json: recipe.json.deepCopy() })
    }
  })
  return { all: all, sources: sources }
}

function eiPurebloomUnsupported(reason) {
  throw { purebloomUnsupported: true, message: reason }
}

function eiPurebloomItemId(block) {
  let blockId = String(EI_PUREBLOOM_BUILTIN.BLOCK.getKey(block))
  let item = block.asItem()
  let id = String(EI_PUREBLOOM_BUILTIN.ITEM.getKey(item))
  if (id === 'minecraft:air' || Item.of(id).isEmpty()) {
    eiPurebloomUnsupported('方块 ' + blockId + ' 没有物品形态，不能用水桶等展示替代品代替真实原料')
  }
  if (!EI_PUREBLOOM_OBJECTS.equals(EI_PUREBLOOM_BLOCK.byItem(item), block)) {
    eiPurebloomUnsupported('方块 ' + blockId + ' 的物品并非可逆的对应方块：' + id)
  }
  return id
}

function eiPurebloomInputBlocks(input, json, blockTags) {
  let type = String(json.get('type').getAsString())
  if (type === 'botania:block') {
    return [input.block()]
  }
  if (type === 'botania:state') {
    let state = input.state()
    if (!state.getProperties().isEmpty()) {
      eiPurebloomUnsupported('输入限定具体方块状态，普通物品不能表达：' + String(state))
    }
    return [state.getBlock()]
  }
  if (type === 'botania:tag') {
    // 方块标签不等于同名物品标签，也不能读上一轮 BuiltInRegistries 的标签。
    let holders = blockTags.get(input.tag().location())
    let blocks = []
    if (holders !== null) {
      let iterator = holders.iterator()
      while (iterator.hasNext()) {
        blocks.push(iterator.next().value())
      }
    }
    if (blocks.length === 0) {
      eiPurebloomUnsupported('本轮方块标签为空：' + String(input.tag().location()))
    }
    return blocks
  }
  eiPurebloomUnsupported('尚不能等价转换的输入 StateIngredient：' + type)
}

function eiPurebloomOutputBlock(output, json) {
  let type = String(json.get('type').getAsString())
  if (type === 'botania:block') {
    return output.block()
  }
  if (type === 'botania:state') {
    let state = output.state()
    if (!EI_PUREBLOOM_OBJECTS.equals(state, state.getBlock().defaultBlockState())) {
      eiPurebloomUnsupported('输出指定非默认方块状态，普通物品不能保留：' + String(state))
    }
    return state.getBlock()
  }
  eiPurebloomUnsupported('输出包含标签、随机或复合状态，不能擅自选定一种产物：' + type)
}

function eiPurebloomCopyProperties(recipe, inputBlocks, outputBlock) {
  if (!recipe.isCopyInputProperties()) {
    return false
  }
  let outputProperties = outputBlock.defaultBlockState().getProperties().iterator()
  let shared = false
  while (outputProperties.hasNext()) {
    let property = outputProperties.next()
    for (let i = 0; i < inputBlocks.length; i++) {
      if (inputBlocks[i].defaultBlockState().hasProperty(property)) {
        // 当前活木仅复制 axis；物品没有原木的放置朝向，重新放置时由玩家决定。
        if (String(property.getName()) !== 'axis') {
          eiPurebloomUnsupported('copy_properties 包含物品无法保留的非原木轴向属性：' + String(property.getName()))
        }
        shared = true
      }
    }
  }
  return shared
}

function eiPurebloomDuration(recipe) {
  // 原花每 tick 轮询八邻位之一；time 是每个位置的进度次数，不是总游戏 tick。
  // 此版 codec 的省略 time 为 0（下次轮询即完成），不能误用类中 DEFAULT_TIME=150。
  let ticks = Math.max(1, Number(recipe.getTime())) * 8
  if (!Number.isSafeInteger(ticks) || ticks > 2147483647) {
    throw new Error('[素华净生仪] 白雏菊耗时超出 MMCE 正 int 范围：' + ticks)
  }
  return ticks
}

function eiPurebloomPlan(source, recipe, blockTags) {
  if (recipe.getPreUpdateFunction().isPresent() || recipe.getSuccessFunction().isPresent()) {
    eiPurebloomUnsupported('含 pre_update_function / success_function 世界函数，不能丢弃副作用后转成物品配方')
  }
  let inputBlocks = eiPurebloomInputBlocks(recipe.getInput(), source.json.getAsJsonObject('input'), blockTags)
  let outputBlock = eiPurebloomOutputBlock(recipe.getOutput(), source.json.getAsJsonObject('output'))
  let output = eiPurebloomItemId(outputBlock)
  let copiedAxis = eiPurebloomCopyProperties(recipe, inputBlocks, outputBlock)
  let inputs = Object.create(null)
  inputBlocks.forEach(block => { inputs[eiPurebloomItemId(block)] = true })
  let ids = Object.keys(inputs).sort()
  let baseId = EI_PUREBLOOM_PREFIX + 'pure_daisy/' + source.id.replace(':', '/')
  return ids.map(input => ({
    id: ids.length === 1 ? baseId : baseId + '/input/' + input.replace(':', '/'),
    source: source.id, input: input, output: output, ticks: eiPurebloomDuration(recipe), copiedAxis: copiedAxis
  }))
}

function eiPurebloomHornResult(context, passed, detail) {
  // 诊断失败不能改变原有门禁判定；此处不写控制器、仓库或物品数据。
  try {
    let key = String(context.dimension()) + ' ' + String(context.controllerPosition())
    let signature = (passed ? 'PASS ' : 'BLOCK ') + detail
    let previous = EI_PUREBLOOM_HORN_DIAGNOSTICS[key]
    let now = Date.now()
    if (!previous || (previous.signature !== signature && now - previous.at >= 30000)) {
      EI_PUREBLOOM_HORN_DIAGNOSTICS[key] = { signature: signature, at: now }
      console.info('[素华净生仪/号角门禁] ' + key + ' ' + signature)
    }
  } catch (error) {
    // 日志只用于定位，不能让诊断错误阻止或放行配方。
  }
  return passed
}

function eiPurebloomHasHorn(preparation, hornItem) {
  let context = preparation.getContext()
  let server = EI_PUREBLOOM_SERVER.getCurrentServer()
  if (server === null) {
    return eiPurebloomHornResult(context, false, 'SERVER_UNAVAILABLE')
  }
  // KubeJS 381 同时暴露 ResourceKey / ResourceLocation 重载；显式选择，避免 Rhino 转换歧义。
  let level = server['getLevel(net.minecraft.resources.ResourceKey)'](EI_PUREBLOOM_KEY.create(EI_PUREBLOOM_REGISTRIES.DIMENSION, context.dimension()))
  if (level === null) {
    return eiPurebloomHornResult(context, false, 'LEVEL_UNAVAILABLE')
  }
  let controller = level.getBlockEntity(context.controllerPosition())
  if (controller === null) {
    return eiPurebloomHornResult(context, false, 'CONTROLLER_UNAVAILABLE')
  }
  // 准备回调期间 canCommit 会被 dispatch 守卫拒绝，不能在这里 capture 付款票据。
  // 使用已发布结构的只读观察入口；按真实结构坐标读输入仓，不触发付款、预留或缓存库存。
  let registration = controller.structureRegistration()
  if (registration === null || !registration.currentForObservation(level)) {
    return eiPurebloomHornResult(context, false, 'STRUCTURE_UNAVAILABLE')
  }
  let pattern = registration.pattern
  let parts = pattern.definition.parts()
  let indices = pattern.recipePartIndices()
  let observed = []
  for (let p = 0; p < indices.size(); p++) {
    let index = indices.get(p)
    if (!EI_PUREBLOOM_OBJECTS.equals(EI_PUREBLOOM_PORT_KIND.ITEM_INPUT, parts.get(index).rule().port())) {
      continue
    }
    let position = pattern.position(index)
    if (!level.hasChunkAt(position)) {
      return eiPurebloomHornResult(context, false, 'INPUT_CHUNK_UNAVAILABLE')
    }
    let port = level.getBlockEntity(position)
    if (!(port instanceof EI_PUREBLOOM_MACHINE_PORT) || !port.schemaSupported()
        || !EI_PUREBLOOM_OBJECTS.equals(EI_PUREBLOOM_PORT_KIND.ITEM_INPUT, port.kind())) {
      return eiPurebloomHornResult(context, false, 'INPUT_PORT_UNAVAILABLE')
    }
    if (port.resourceTransactionInProgress()) {
      return eiPurebloomHornResult(context, false, 'INPUT_PORT_BUSY')
    }
    let inventory = port.inventory()
    for (let s = 0; s < inventory.getSlots(); s++) {
      let stack = inventory.getStackInSlot(s)
      if (!stack.isEmpty()) {
        try {
          observed.push('slot=' + s + '/' + String(EI_PUREBLOOM_BUILTIN.ITEM.getKey(stack.getItem())) + 'x' + stack.getCount())
        } catch (error) {
          // 物品 ID 仅用于日志，不参与工具是否存在的比较。
        }
      }
      if (!stack.isEmpty() && stack.getCount() >= 1 && EI_PUREBLOOM_OBJECTS.equals(hornItem, stack.getItem())) {
        return eiPurebloomHornResult(context, true, 'HORN_PRESENT ' + observed.join('; '))
      }
    }
  }
  return eiPurebloomHornResult(context, false, 'HORN_NOT_FOUND ' + observed.join('; '))
}

ServerEvents.recipes(event => {
  let snapshot = eiPurebloomFinalRecipes(event)
  let codec = EI_PUREBLOOM_CONDITIONAL_OPS.createConditionalCodec(EI_PUREBLOOM_SERIALIZER.CODEC.codec())
  let blockTags = event.registries.getAllTags(EI_PUREBLOOM_REGISTRIES.BLOCK)
  let plans = []
  let imported = 0
  let skipped = 0
  let disabled = 0
  let livingrockTicks = null
  snapshot.sources.forEach(source => {
    // 原生 codec 同时核对 StateIngredient、条件函数和本轮 NeoForge 条件。解码错误应显式失败。
    let decoded
    try {
      decoded = codec.parse(event.ops.json(), source.json).getOrThrow()
    } catch (error) {
      throw new Error('[素华净生仪] 解码白雏菊配方失败 ' + source.id + '：' + String(error))
    }
    if (!decoded.isPresent()) {
      disabled++
      return
    }
    let recipe = decoded.get()
    try {
      let variants = eiPurebloomPlan(source, recipe, blockTags)
      if (source.id === EI_PUREBLOOM_LIVINGROCK_SOURCE) {
        if (variants.some(plan => plan.output !== 'botania:livingrock')) {
          throw new Error('[素华净生仪] 活石源配方已改为其他输出，必须重新核对号角配方')
        }
        livingrockTicks = eiPurebloomDuration(recipe)
      }
      plans = plans.concat(variants)
      imported++
    } catch (error) {
      if (!error.purebloomUnsupported) {
        throw error
      }
      skipped++
      console.warn('[素华净生仪] 未桥接 ' + source.id + '：' + error.message + '；原白雏菊配方保留')
    }
  })
  if (livingrockTicks === null) {
    throw new Error('[素华净生仪] 缺少可等价转换的最终活石白雏菊配方，拒绝猜测号角配方耗时')
  }
  let hornId = EI_PUREBLOOM_PREFIX + 'horn/cobblestone_to_livingrock'
  let generated = Object.create(null)
  plans.map(plan => plan.id).concat([hornId]).forEach(id => {
    if (snapshot.all[id] || generated[id]) {
      throw new Error('[素华净生仪] 目标配方 ID 冲突：' + id)
    }
    generated[id] = true
  })
  let horn = Item.of(EI_PUREBLOOM_HORN)
  if (horn.isEmpty()) {
    throw new Error('[素华净生仪] 瓦解之号角物品不存在：' + EI_PUREBLOOM_HORN)
  }
  plans.forEach(plan => {
    let builder = RecipeBuilder.newBuilder(event, plan.id, EI_PUREBLOOM_MACHINE, plan.ticks)
      .addItemInputIgnoringComponents(Item.of(plan.input))
      .addItemOutput(Item.of(plan.output))
      .setParallelized(true)
      .addRecipeTooltip('白雏菊来源：' + plan.source)
    if (plan.copiedAxis) {
      builder.addRecipeTooltip('原木轴向仅属于放置状态；输出为普通活木物品，放置时重新选择轴向')
    }
    builder.build()
  })
  let hornItem = horn.getItem()
  let requireHorn = preparation => {
    if (!eiPurebloomHasHorn(preparation, hornItem)) {
      preparation.preventProgressing('物品输入仓需要至少 1 支瓦解之号角（不消耗、不扣耐久）')
    }
  }
  // 号角不入计数量物品行：此版 factory 即使 chance=0 / parallelUnaffected，也会按批量 N 预留 N 支。
  // 只读必需门禁 + 原生圆石付款，允许 1 支带任意组件的号角供全部线程/批量共享。
  RecipeBuilder.newBuilder(event, hornId, EI_PUREBLOOM_MACHINE, livingrockTicks)
    .addItemInputIgnoringComponents(Item.of('minecraft:cobblestone'))
    .addItemOutput(Item.of('botania:livingrock'))
    .setParallelized(true)
    .addPreCheckHandler(requireHorn)
    .addPostCheckHandler(requireHorn)
    .addPreTickHandler(requireHorn)
    .addRecipeTooltip('必需工具：物品输入仓中至少 1 支瓦解之号角，可供所有线程和批量并行共享')
    .addRecipeTooltip('号角不消耗、不扣耐久、不改组件；加工中取走则暂停，放回后继续')
    .addRecipeTooltip('每份消耗 1 圆石 → 1 活石；耗时沿用最终白雏菊活石配方：' + livingrockTicks + ' tick')
    .build()
  console.info('[素华净生仪] 最终白雏菊 ' + snapshot.sources.length + ' 条：桥接源 ' + imported
    + ' 条 → 机器 ' + plans.length + ' 条，跳过 ' + skipped + ' 条，条件禁用 ' + disabled
    + ' 条；新增号角 1 条（' + livingrockTicks + ' tick）；共 ' + (plans.length + 1) + ' 条；原白雏菊配方保留')
  console.info('[素华净生仪/号角门禁] 诊断已启用：仅记录首次判定及限频后的结果变化，不改变配方结算')
})
