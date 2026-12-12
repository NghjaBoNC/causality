import { HistoryLog } from './core/log.js';
import { SimulationEngine, TimeSystem } from './core/engine.js';
import { UIController } from './ui/controller.js';

HistoryLog.onDanger = () => {
  if (UIController.isAutoPauseEnabled()) TimeSystem.setSpeed(0);
};
SimulationEngine.onUpdate = () => UIController.render();

UIController.init();
TimeSystem.init();
