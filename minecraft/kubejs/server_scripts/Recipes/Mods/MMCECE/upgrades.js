MMCECEUpgradeEvents.register(event => {
  event.fixedUpgrade('mekanism:upgrade_speed', 'kubejs:entropy_crucible_speed')
    .speed(3, 2)
    .compatibleMachine('mmcece:crucible')
    .maxCount(4)
    .addDescriptions('环形炼金坩埚速度提高 50%；最多安装 4 件')
})
