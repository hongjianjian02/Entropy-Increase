if (Platform.isLoaded('mmcece')) {
  MMCECEUpgradeEvents.register(event => {
    // EI Core applies these marker upgrades at the frozen-recipe boundary so that
    // zero-FE recipes keep their original duration and the total-FE rule remains
    // explicit. MMCE still owns the bus, snapshot and persistence lifecycle.
    // Fixed-upgrade definition IDs must use kubejs:; item IDs remain eicore:.
    event.fixedUpgrade('eicore:mmce_speed_upgrade', 'kubejs:mmce_speed_upgrade_effect')
      .recipeModifier('duration', 'input', 'multiply', 1.0)
      .compatibleMachine('mmcece:skyveinextractor')
      .maxCount(3)
      .addDescriptions('速度升级：运行时间 -25%，适用于正 FE/tick 配方；该配方总能耗 +10%；同类最多 3 件');

    event.fixedUpgrade('eicore:mmce_energy_saving_upgrade', 'kubejs:mmce_energy_saving_upgrade_effect')
      .recipeModifier('energy', 'input', 'multiply', 1.0)
      .compatibleMachine('mmcece:skyveinextractor')
      .maxCount(3)
      .addDescriptions('节能升级：正 FE/tick 配方总能耗 -25%；运行时间不变；同类最多 3 件');

    console.info('[MMCE 升级] 已声明穹脉速度/节能升级各 1 种，定义 ID 使用 kubejs:；同类最多 3 件');
  });
}
