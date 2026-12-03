// priority: -1000
// MMCECE 26.11.28-beta：穹脉采掘机的天境夜间与主世界地脉概率采矿。

const EI_SKYVEIN_SERVER = Java.loadClass('net.neoforged.neoforge.server.ServerLifecycleHooks')
const EI_SKYVEIN_REGISTRIES = Java.loadClass('net.minecraft.core.registries.Registries')
const EI_SKYVEIN_BUILTIN = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries')
const EI_SKYVEIN_LOCATION = Java.loadClass('net.minecraft.resources.ResourceLocation')
const EI_SKYVEIN_KEY = Java.loadClass('net.minecraft.resources.ResourceKey')
const EI_SKYVEIN_MACHINE_PORT = Java.loadClass('com.lw.modularmachine.blockentity.MachinePortBlockEntity')
const EI_SKYVEIN_PORT_KIND = Java.loadClass('com.lw.modularmachine.machine.PortKind')
const EI_SKYVEIN_OBJECTS = Java.loadClass('java.util.Objects')

const EI_SKYVEIN_MACHINE = 'mmcece:skyveinextractor'
const EI_SKYVEIN_RECIPE = 'kubejs:skyvein_extractor/aether_night_mining'
const EI_SKYVEIN_DIMENSION = 'aether:the_aether'
const EI_SKYVEIN_OVERWORLD_RECIPE = 'kubejs:skyvein_extractor/overworld_mining'
const EI_SKYVEIN_OVERWORLD_DIMENSION = 'minecraft:overworld'
const EI_SKYVEIN_SUN_ALTAR = 'aether:sun_altar'
const EI_SKYVEIN_DURATION_TICKS = 200
const EI_SKYVEIN_ENERGY_PER_TICK = 100
const EI_SKYVEIN_NIGHT_START = 13000
const EI_SKYVEIN_NIGHT_END = 23000
const EI_SKYVEIN_SUCCESS_CHANCE = 0.90
const EI_SKYVEIN_DRILL_BITS = [
  'pneumaticcraft:drill_bit_iron',
  'pneumaticcraft:drill_bit_compressed_iron',
  'pneumaticcraft:drill_bit_diamond',
  'pneumaticcraft:drill_bit_netherite'
]

// 组内权重总和为 90%；组级成功率为 90%，因此每项有效概率就是表中百分比，剩余 10% 为空产出。
// 所有产物都是世界生成矿物/石头对应的物品本身，不读取、破坏或生成世界方块。
const EI_SKYVEIN_OUTPUTS = [
  { item: 'aether:holystone', name: '天境石', chance: 30 },
  { item: 'aether:ambrosium_ore', name: '神能矿石', chance: 10 },
  { item: 'aether:zanite_ore', name: '紫晶矿石', chance: 7 },
  { item: 'aether:gravitite_ore', name: '重力石矿石', chance: 2 },
  { item: 'deep_aether:skyjade_ore', name: '天空翡翠矿石', chance: 5 },
  { item: 'deep_aether:aseterite', name: '紫菀岩', chance: 30 },
  { item: 'deep_aether:raw_clorite', name: '粗制绿宝石', chance: 5 },
  { item: 'eicore:tianqing_ore', name: '天青矿石', chance: 1 }
]

const EI_SKYVEIN_OVERWORLD_OUTPUTS = [
  { item: 'minecraft:stone', name: '石头', chance: 35 },
  { item: 'minecraft:deepslate', name: '深板岩', chance: 15 },
  { item: 'minecraft:coal_ore', name: '煤矿石', chance: 7 },
  { item: 'minecraft:iron_ore', name: '铁矿石', chance: 6 },
  { item: 'minecraft:copper_ore', name: '铜矿石', chance: 5 },
  { item: 'mekanism:tin_ore', name: '锡矿石', chance: 4 },
  { item: 'mekanism:lead_ore', name: '铅矿石', chance: 3 },
  { item: 'minecraft:gold_ore', name: '金矿石', chance: 3 },
  { item: 'minecraft:redstone_ore', name: '红石矿石', chance: 3 },
  { item: 'immersiveengineering:ore_silver', name: '银矿石', chance: 2 },
  { item: 'immersiveengineering:ore_nickel', name: '镍矿石', chance: 2 },
  { item: 'mekanism:osmium_ore', name: '锇矿石', chance: 2 },
  { item: 'minecraft:lapis_ore', name: '青金石矿石', chance: 2 },
  { item: 'minecraft:diamond_ore', name: '钻石矿石', chance: 0.8 },
  { item: 'minecraft:emerald_ore', name: '绿宝石矿石', chance: 0.2 }
]

const EI_SKYVEIN_MINING = [
  {
    recipe: EI_SKYVEIN_RECIPE, dimension: EI_SKYVEIN_DIMENSION, name: '天境',
    night: true, sunAltar: false, outputs: EI_SKYVEIN_OUTPUTS
  },
  {
    recipe: EI_SKYVEIN_OVERWORLD_RECIPE, dimension: EI_SKYVEIN_OVERWORLD_DIMENSION, name: '主世界',
    night: false, sunAltar: true, outputs: EI_SKYVEIN_OVERWORLD_OUTPUTS
  }
]

function eiSkyveinRunGate(preparation, mining) {
  let context = preparation.getContext()
  let dimension = String(context.dimension())
  if (dimension !== mining.dimension) {
    preparation.preventProgressing('仅能在' + mining.name + '维度（' + mining.dimension + '）采掘')
    return
  }

  let server = EI_SKYVEIN_SERVER.getCurrentServer()
  if (server === null) {
    preparation.preventProgressing('无法取得服务端' + mining.name + '世界，采掘已暂停')
    return
  }

  let dimensionKey = EI_SKYVEIN_KEY.create(
    EI_SKYVEIN_REGISTRIES.DIMENSION,
    EI_SKYVEIN_LOCATION.parse(mining.dimension)
  )
  let level = server['getLevel(net.minecraft.resources.ResourceKey)'](dimensionKey)
  if (level === null) {
    preparation.preventProgressing('无法取得服务端' + mining.name + '世界，采掘已暂停')
    return
  }

  if (mining.night) {
    let timeOfDay = level.getDayTime() % 24000
    if (timeOfDay < 0) {
      timeOfDay += 24000
    }
    if (timeOfDay < EI_SKYVEIN_NIGHT_START || timeOfDay >= EI_SKYVEIN_NIGHT_END) {
      preparation.preventProgressing('穹脉采掘机仅在天境夜晚（游戏时间 13000–22999）运转')
      return
    }
  }

  let controller = level.getBlockEntity(context.controllerPosition())
  if (controller === null) {
    preparation.preventProgressing('无法读取穹脉采掘机结构，采掘已暂停')
    return
  }

  let registration = controller.structureRegistration()
  if (registration === null || !registration.currentForObservation(level)) {
    preparation.preventProgressing('无法读取穹脉采掘机输入仓，采掘已暂停')
    return
  }

  let pattern = registration.pattern
  let parts = pattern.definition.parts()
  let indices = pattern.recipePartIndices()
  let hasDrill = false
  let hasSunAltar = !mining.sunAltar
  for (let p = 0; p < indices.size(); p++) {
    let index = indices.get(p)
    if (!EI_SKYVEIN_OBJECTS.equals(EI_SKYVEIN_PORT_KIND.ITEM_INPUT, parts.get(index).rule().port())) {
      continue
    }

    let position = pattern.position(index)
    if (!level.hasChunkAt(position)) {
      preparation.preventProgressing('穹脉采掘机物品输入仓所在区块未加载，采掘已暂停')
      return
    }

    let port = level.getBlockEntity(position)
    if (!(port instanceof EI_SKYVEIN_MACHINE_PORT) || !port.schemaSupported()
        || !EI_SKYVEIN_OBJECTS.equals(EI_SKYVEIN_PORT_KIND.ITEM_INPUT, port.kind())) {
      preparation.preventProgressing('无法读取穹脉采掘机物品输入仓，采掘已暂停')
      return
    }
    if (port.resourceTransactionInProgress()) {
      preparation.preventProgressing('穹脉采掘机物品输入仓正在处理物品，采掘已暂停')
      return
    }

    let inventory = port.inventory()
    for (let slot = 0; slot < inventory.getSlots(); slot++) {
      let stack = inventory.getStackInSlot(slot)
      if (stack.isEmpty()) {
        continue
      }
      let itemId = String(EI_SKYVEIN_BUILTIN.ITEM.getKey(stack.getItem()))
      if (EI_SKYVEIN_DRILL_BITS.indexOf(itemId) >= 0) {
        hasDrill = true
      }
      if (itemId === EI_SKYVEIN_SUN_ALTAR) {
        hasSunAltar = true
      }
      // 工具只读门禁：不声明付款行，也不按线程或并行数预留；两种条件必须同时满足。
      if (hasDrill && hasSunAltar) {
        return
      }
    }
  }

  if (!hasDrill) {
    preparation.preventProgressing('穹脉采掘机物品输入仓需要至少 1 枚气动工艺钻头（不消耗、不扣耐久）')
    return
  }
  preparation.preventProgressing('主世界采掘需要物品输入仓内至少 1 个日轮祭坛（不消耗，全机线程及并行共享）')
  return
}

function eiSkyveinRegisterMining(event, mining) {
  let totalChance = mining.outputs.reduce((sum, output) => sum + output.chance, 0)
  if (Math.abs(totalChance - EI_SKYVEIN_SUCCESS_CHANCE * 100) > 0.000000001) {
    throw new Error('[穹脉采掘机] ' + mining.recipe + ' 概率总和必须为 90%，当前为 ' + totalChance + '%')
  }
  if (mining.sunAltar && Ingredient.of(EI_SKYVEIN_SUN_ALTAR).isEmpty()) {
    throw new Error('[穹脉采掘机] 找不到必需工具：' + EI_SKYVEIN_SUN_ALTAR)
  }

  let outputPool = IngredientArrayBuilder.newBuilder()
  mining.outputs.forEach(output => {
    let ingredient = Ingredient.of(output.item)
    if (ingredient.isEmpty()) {
      throw new Error('[穹脉采掘机] 找不到原矿物品：' + output.item)
    }
    outputPool['addChancedIngredient(net.minecraft.world.item.crafting.Ingredient,java.lang.Number)'](
      ingredient,
      output.chance / 100
    )
  })

  let gate = preparation => eiSkyveinRunGate(preparation, mining)
  let builder = RecipeBuilder.newBuilder(event, mining.recipe, EI_SKYVEIN_MACHINE, EI_SKYVEIN_DURATION_TICKS)
    .addEnergyPerTickInput(EI_SKYVEIN_ENERGY_PER_TICK)
    .addRandomItemOutput(outputPool)
    .setChance(EI_SKYVEIN_SUCCESS_CHANCE)
    .setParallelized(true)
    .addPreCheckHandler(gate)
    .addPostCheckHandler(gate)
    .addPreTickHandler(gate)
    .addRecipeTooltip('只在' + mining.name + '维度' + (mining.night ? '夜晚' : '全天') + '概率采掘；不会挖掘、扫描或生成世界矿石方块')
    .addRecipeTooltip('必须在穹脉采掘机物品输入仓放入至少 1 枚气动工艺钻头才会工作；钻头不消耗、不扣耐久，取出后暂停')
    .addRecipeTooltip('每个实际并行作业独立判定一次；每次最多产出 1 个，也可能没有产物')

  if (mining.sunAltar) {
    builder.addRecipeTooltip('还需至少 1 个日轮祭坛放在物品输入仓，不消耗、不改数据组件，全机线程及并行共享；取出后暂停')
    builder.addRecipeTooltip('钻头与祭坛需占用不同槽位，请使用至少 2 槽的现有物品输入仓')
  }
  for (let first = 0; first < mining.outputs.length; first += 4) {
    builder.addRecipeTooltip(mining.outputs.slice(first, first + 4)
      .map(output => output.name + ' ' + output.chance + '% ×1').join('；'))
  }
  builder.addRecipeTooltip('无产出 10%；空产出仍正常完成作业并消耗电力')
  builder.addRecipeTooltip('每次作业耗时 200 tick，消耗 100 FE/t；'
    + (mining.night ? '白天或离开天境维度时暂停' : '仅主世界全天运转，缺少任一必需物品时暂停'))

  builder.build()
  console.info('[穹脉采掘机] 已注册' + mining.recipe + '：单次作业成功率 90%，无产出率 10%，共 ' + mining.outputs.length + ' 种候选产物')
}

ServerEvents.recipes(event => {
  EI_SKYVEIN_MINING.forEach(mining => eiSkyveinRegisterMining(event, mining))
})
