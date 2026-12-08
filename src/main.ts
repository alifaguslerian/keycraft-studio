import './styles/tokens.css';
import './styles/reset.css';
import './styles/keyboard-3d.css';
import { mount } from 'svelte';
import App from './App.svelte';

const app = mount(App, {
  target: document.getElementById('app')!
});

export default app;
