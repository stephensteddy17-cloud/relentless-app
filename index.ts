import { registerRootComponent } from 'expo';
import App from './App';

// Initialize React Native Web event system for proper click handling
if (typeof document !== 'undefined') {
  // Force enable click events
  document.addEventListener('click', () => {}, { capture: true, passive: false });
  document.addEventListener('touchstart', () => {}, { passive: true });
  
  // Ensure pointer events are enabled
  if (document.body) {
    document.body.style.touchAction = 'manipulation';
  }
}

// registerRootComponent calls AppRegistry.registerComponent('main', () => App);
// It also ensures that whether you load the app in Expo Go or in a native build,
// the environment is set up appropriately
registerRootComponent(App);