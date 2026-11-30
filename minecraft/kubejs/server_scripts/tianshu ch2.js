// 天枢之星右键 → 给予 chapter2 阶段（第二章通关，开启第三章）
ItemEvents.rightClicked('eicore:tianshu_star', event => {
  const player = event.player
  if (AStages.playerHasStage(player, 'chapter2')) {
    player.tell('§7你已经开启过这条通路了')
    return
  }
  AStages.addStageToPlayer(player, 'chapter2')
  player.tell('§a天枢之星的力量涌入你的身体，新的通路开启了')
})