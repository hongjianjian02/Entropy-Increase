// 击败末影龙后全服开放 Hostile Neural Networks 配方。
// 保留原配方限制；下方末影龙检查沿用原有全服阶段授予，不修改配方内容。
// 每条规则只检查自己的 ID；配方重载重建，服务器加载事件兜底。
;(function () {
  const EI_HNN_DRAGON_STAGE = 'hostilenetworks_dragon_defeated'

  var registerEIHNNDragonRestrictions = event => {
    try {
      var manager = Java.loadClass('com.alessandro.astages.engine.ARestrictionManager')

      if (manager.RECIPE_INSTANCE.getRestriction('hnn_dragon_entry') == null) {
        AStages.addRestrictionForModRecipe('hnn_dragon_entry', EI_HNN_DRAGON_STAGE, 'hostilenetworks')
      }
      console.info('[stages/registerEIHNNDragonRestrictions] 限制注册检查完成')
    } catch (err) {
      console.error('[stages/registerEIHNNDragonRestrictions] 注册失败: ' + err)
    }
  }

  ServerEvents.recipes(registerEIHNNDragonRestrictions)
  ServerEvents.loaded(registerEIHNNDragonRestrictions)

  ServerEvents.tick(event => {
    const server = event.server
    if (server.getTickCount() % 20 !== 0 || AStages.serverHasStage(EI_HNN_DRAGON_STAGE)) return

    const end = server.getLevel('minecraft:the_end')
    if (!end) return

    const dragonFight = end.getDragonFight()
    if (!dragonFight || !dragonFight.hasPreviouslyKilledDragon()) return

    AStages.addStageToServer(EI_HNN_DRAGON_STAGE, false, false, false)
    server.tell('§a末影龙已被击败，Hostile Neural Networks 配方已全服解锁。')
  })
})()
